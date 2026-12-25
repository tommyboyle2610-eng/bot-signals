package uk.secondlife.botsignals;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.res.Configuration;
import android.media.*;
import android.os.*;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
import java.io.*;

/** Shows the screens in assets/ and plays the signals. The app has no internet permission. */
public class MainActivity extends Activity {
    private static final String HOME = "file:///android_asset/index.html";
    private final Handler ui = new Handler(Looper.getMainLooper());
    private final short[][] pre = new short[5][], alt = new short[5][], sym = new short[4][];
    private AudioManager audio;
    private AudioTrack track;
    private WebView web;
    private int oldVolume = -1;

    private int frames;
    private long giveUp;
    private AudioFocusRequest focus;

    /** Waits until the speaker has really played everything, so the end of a signal is never cut off. */
    private final Runnable watch = new Runnable() {
        @Override public void run() {
            if (track == null) return;
            boolean ended = track.getPlaybackHeadPosition() >= frames;
            if (!ended && SystemClock.uptimeMillis() < giveUp) { ui.postDelayed(this, 40); return; }
            ui.postDelayed(ended ? finished : failed, ended ? 250 : 0);
        }
    };
    private final Runnable finished = new Runnable() {
        @Override public void run() { stopTrack(); tell("done", ""); }
    };
    private final Runnable failed = new Runnable() {
        @Override public void run() { stopTrack(); tell("error", ""); }
    };

    @SuppressLint({"SetJavaScriptEnabled", "JavascriptInterface"})
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        audio = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        oldVolume = getPreferences(MODE_PRIVATE).getInt("oldVolume", -1);
        audio.registerAudioDeviceCallback(devices, ui);
        // Spin Master's own signal recordings, used with permission.
        int[] p = {R.raw.pre0, R.raw.pre1, R.raw.pre2, R.raw.pre3, R.raw.pre4};
        int[] s = {R.raw.sym0, R.raw.sym1, R.raw.sym2, R.raw.sym3};
        for (int i = 0; i < p.length; i++) pre[i] = load(p[i]);
        for (int i = 0; i < s.length; i++) sym[i] = load(s[i]);
        alt[0] = load(R.raw.alt0); alt[1] = sym[1]; alt[2] = sym[3]; alt[3] = sym[0]; alt[4] = sym[2];

        boolean dark = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        if (!dark) {
            int f = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            f |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            getWindow().getDecorView().setSystemUiVisibility(f);
        }
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.bg));
        web.setFitsSystemWindows(true);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { stopTrack(); recreate(); return true; }
        });
        web.addJavascriptInterface(new Bridge(), "Bot");
        setContentView(web);
        web.loadUrl(HOME);
    }

    /** Called by the screens, on a background thread. */
    private final class Bridge {
        @JavascriptInterface public void send(final int code, final boolean other, final boolean longer, final boolean boost) {
            ui.post(new Runnable() { @Override public void run() { play(code, other, longer, boost); } });
        }
        @JavascriptInterface public void stop() {
            ui.post(new Runnable() { @Override public void run() { cancel(""); } });
        }
        @JavascriptInterface public String audio() {
            return "{\"now\":" + audio.getStreamVolume(AudioManager.STREAM_MUSIC) + ",\"max\":"
                    + audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC) + ",\"other\":" + otherOutput() + "}";
        }
        @JavascriptInterface public void tap() {
            ui.post(new Runnable() { @Override public void run() {
                if (web != null) web.performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY); } });
        }
    }

    private void play(int code, boolean other, boolean longer, boolean boost) {
        if (!started) { tell("stopped", ""); return; }
        stopTrack();
        int[] routes = longer ? new int[]{Signal.LEFT, Signal.RIGHT, Signal.BOTH} : new int[]{Signal.LEFT, Signal.RIGHT};
        short[] pcm = Signal.build(code, other ? alt : pre, sym, routes);
        frames = pcm.length / 2;
        AudioAttributes.Builder sound = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC);
        // Surround effects would blur the tones.
        if (Build.VERSION.SDK_INT >= 32) sound.setSpatializationBehavior(AudioAttributes.SPATIALIZATION_BEHAVIOR_NEVER);
        AudioAttributes how = sound.build();
        try {
            // Pause music and hold back notification sounds, which would drown out the signal.
            focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_EXCLUSIVE)
                    .setAudioAttributes(how).setOnAudioFocusChangeListener(new AudioManager.OnAudioFocusChangeListener() {
                        @Override public void onAudioFocusChange(int change) { if ((change == AudioManager.AUDIOFOCUS_LOSS || change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) && track != null) cancel("cut"); }
                    }, ui).build();
            if (audio.requestAudioFocus(focus) != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) {
                stopTrack();
                tell("error", "busy"); // for example during a phone call
                return;
            }
            track = new AudioTrack.Builder()
                    .setAudioAttributes(how)
                    .setAudioFormat(new AudioFormat.Builder().setSampleRate(Signal.RATE)
                            .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                            .setChannelMask(AudioFormat.CHANNEL_OUT_STEREO).build())
                    .setTransferMode(AudioTrack.MODE_STATIC)
                    .setBufferSizeInBytes(pcm.length * 2).build();
            if (track.write(pcm, 0, pcm.length) != pcm.length) throw new IllegalStateException("write");
            // Use the phone's own speaker even if headphones or a Bluetooth speaker are connected.
            for (AudioDeviceInfo d : audio.getDevices(AudioManager.GET_DEVICES_OUTPUTS))
                if (d.getType() == AudioDeviceInfo.TYPE_BUILTIN_SPEAKER) { track.setPreferredDevice(d); break; }
            if (boost) louder();
            track.play();
        } catch (RuntimeException e) {
            stopTrack();
            tell("error", "");
            return;
        }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        int ms = (int) (frames * 1000L / Signal.RATE);
        tell("started", String.valueOf(ms));
        giveUp = SystemClock.uptimeMillis() + ms + 3000;
        ui.postDelayed(watch, 40);
    }

    private void cancel(String why) {
        stopTrack();
        tell("stopped", why);
    }

    /** Full volume for the signal. Never while headphones or another speaker are connected: it could hurt someone's ears. */
    private void louder() {
        if (otherOutput()) return;
        int now = audio.getStreamVolume(AudioManager.STREAM_MUSIC), max = audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
        if (now >= max) return;
        try {
            audio.setStreamVolume(AudioManager.STREAM_MUSIC, max, 0);
            if (oldVolume < 0) keepVolume(now);
        } catch (SecurityException e) { /* Do Not Disturb can refuse this; send at the current volume. */ }
    }

    private boolean otherOutput() {
        for (AudioDeviceInfo d : audio.getDevices(AudioManager.GET_DEVICES_OUTPUTS)) {
            switch (d.getType()) {
                case 3: case 4: case 5: case 6: // wired headset, headphones, line out
                case 8: case 26: case 27: case 23: // Bluetooth headphones and speakers, hearing aids
                case 9: case 11: case 12: case 13: case 22: // HDMI, USB, dock
                    return true;
                default: // the phone's own outputs, and call-only links such as a watch
            }
        }
        return false;
    }

    private void stopTrack() {
        ui.removeCallbacks(watch);
        ui.removeCallbacks(finished);
        ui.removeCallbacks(failed);
        if (track != null) { track.release(); track = null; }
        if (focus != null) { audio.abandonAudioFocusRequest(focus); focus = null; }
        restoreVolume();
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    /** Remembered on disk too, in case Android closes the app before the volume is put back. */
    private void keepVolume(int v) {
        oldVolume = v;
        getPreferences(MODE_PRIVATE).edit().putInt("oldVolume", v).apply();
    }

    private void restoreVolume() {
        // With headphones connected, wait: this would change their volume, not the speaker's.
        if (oldVolume < 0 || track != null || otherOutput()) return;
        int v = oldVolume;
        keepVolume(-1);
        // Leave it alone if the user has changed the volume since.
        if (audio.getStreamVolume(AudioManager.STREAM_MUSIC) != audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC)) return;
        try { audio.setStreamVolume(AudioManager.STREAM_MUSIC, v, 0); } catch (SecurityException e) { /* as above */ }
    }

    private final Runnable restoreLater = new Runnable() { @Override public void run() { restoreVolume(); } };
    private final AudioDeviceCallback devices = new AudioDeviceCallback() {
        @Override public void onAudioDevicesRemoved(AudioDeviceInfo[] gone) { ui.postDelayed(restoreLater, 600); }
    };

    private void tell(String type, String arg) {
        if (web != null) web.evaluateJavascript("window.botEvent&&botEvent('" + type + "','" + arg + "')", null);
    }

    private boolean started;
    @Override protected void onStart() { super.onStart(); started = true; restoreVolume(); }
    @Override protected void onStop() {
        started = false;
        if (track != null) cancel("");
        super.onStop();
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("!!(window.onBack&&onBack())", new ValueCallback<String>() {
            @Override public void onReceiveValue(String handled) { if (!"true".equals(handled)) finish(); }
        });
    }

    @Override protected void onDestroy() {
        audio.unregisterAudioDeviceCallback(devices);
        ui.removeCallbacksAndMessages(null);
        stopTrack();
        WebView w = web;
        web = null;
        if (w != null) { ((android.view.ViewGroup) w.getParent()).removeView(w); w.destroy(); }
        super.onDestroy();
    }

    private short[] load(int id) {
        try (InputStream in = getResources().openRawResource(id)) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[8192];
            for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
            return Signal.wav(o.toByteArray());
        } catch (IOException e) { throw new RuntimeException(e); }
    }
}
