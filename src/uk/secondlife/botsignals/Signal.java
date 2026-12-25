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

    /** The four tones that carry the card's code, then the two openings that tell Boxer a card is coming. */
    static final double[] SYMBOLS = {14985.35, 15593.90, 16253.95, 16972.37};
    static final double[] OPENING = {16168.44, 15515.17, 16879.12, 14912.61, 16168.44};
    static final double[] OTHER_OPENING = {16253.95, 15593.90, 16972.37, 14985.35, 16253.95};

    static short[][] symbolTones() {
        short[][] t = new short[SYMBOLS.length][];
        for (int i = 0; i < t.length; i++) t[i] = tone(SYMBOLS[i], 1281);
        return t;
    }

    /** The first tone of an opening fills its whole slot. The rest start after a short silence. */
    static short[][] openingTones(double[] hz) {
        short[][] t = new short[hz.length][];
        for (int i = 0; i < t.length; i++) t[i] = tone(hz[i], i == 0 ? 2 : 1281);
        return t;
    }

    /** One 80 ms slot: silence until start, then a tone that swells and fades smoothly. */
    static short[] tone(double hz, int start) {
        final int slot = 3840, end = slot - 1;
        short[] out = new short[slot];
        for (int n = start; n <= end; n++) {
            double swell = 0.5 - 0.5 * Math.cos(2 * Math.PI * (n - start) / (end - start));
            out[n] = (short) Math.round(30008 * swell * Math.sin(2 * Math.PI * hz * n / RATE));
        }
        return out;
    }
}
