package uk.secondlife.botsignals;

/** Builds the audio signal for a 16-bit card code. No Android classes, so it can be tested on a PC. */
final class Signal {
    static final int RATE = 48000;

    static int crc8(int code) {
        int crc = 0xFF;
        int[] order = {code & 0xFF, (code >> 8) & 0xFF}; // low byte first
        for (int b : order) {
            for (int i = 0; i < 8; i++) {
                boolean x = ((crc ^ b) & 0x80) != 0;
                crc = (crc << 1) & 0xFF;
                if (x) crc ^= 0x07;
                b = (b << 1) & 0xFF;
            }
        }
        return crc;
    }

    /** 12 two-bit symbols, most significant first: high byte, low byte, checksum. */
    static int[] symbols(int code) {
        int packet = ((code & 0xFFFF) << 8) | crc8(code);
        int[] s = new int[12];
        for (int i = 0; i < 12; i++) s[i] = (packet >> (22 - 2 * i)) & 3;
        return s;
    }

    static final int LEFT = 1, RIGHT = 2, BOTH = 3;
    static final int LEAD = RATE * 3 / 10, GAP = RATE / 4, TAIL = RATE * 3 / 20;

    /**
     * Stereo sound for a card. A burst is what the original app plays: preamble + 12 symbols, twice.
     * Each entry in routes is one burst and says which speaker plays it. With two speakers playing the
     * same high tone, the sound cancels out in some spots, so each speaker gets a turn on its own.
     */
    static short[] build(int code, short[][] pre, short[][] sym, int[] routes) {
        int[] s = symbols(code);
        int n = 0;
        for (short[] p : pre) n += p.length;
        for (int v : s) n += sym[v].length;
        short[] burst = new short[2 * n];
        int at = 0;
        for (int r = 0; r < 2; r++) {
            for (short[] p : pre) { System.arraycopy(p, 0, burst, at, p.length); at += p.length; }
            for (int v : s) { System.arraycopy(sym[v], 0, burst, at, sym[v].length); at += sym[v].length; }
        }
        short[] out = new short[2 * (LEAD + routes.length * burst.length + (routes.length - 1) * GAP + TAIL)];
        int f = LEAD;
        for (int route : routes) {
            for (int i = 0; i < burst.length; i++, f++) {
                if ((route & LEFT) != 0) out[2 * f] = burst[i];
                if ((route & RIGHT) != 0) out[2 * f + 1] = burst[i];
            }
            f += GAP;
        }
        return out;
    }

    /** Samples of a mono 16-bit WAV file. */
    static short[] wav(byte[] b) {
        int p = 12;
        while (p + 8 <= b.length) {
            int len = (b[p + 4] & 255) | (b[p + 5] & 255) << 8 | (b[p + 6] & 255) << 16 | (b[p + 7] & 255) << 24;
            if (b[p] == 'd' && b[p + 1] == 'a' && b[p + 2] == 't' && b[p + 3] == 'a') {
                short[] s = new short[Math.min(len, b.length - p - 8) / 2];
                for (int i = 0; i < s.length; i++) s[i] = (short) ((b[p + 8 + 2 * i] & 255) | b[p + 9 + 2 * i] << 8);
                return s;
            }
            p += 8 + len + (len & 1);
        }
        throw new IllegalArgumentException("no audio data");
    }
}
