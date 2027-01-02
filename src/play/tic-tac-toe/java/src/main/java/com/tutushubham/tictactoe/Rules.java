package com.tutushubham.tictactoe;

import org.teavm.jso.JSExport;

/**
 * The rules of the 2019 Android game. A board is nine characters, one for each square from the top left:
 * X, O, or a dot for an empty square. TeaVM turns this class into ../rules.js for the browser.
 */
public final class Rules {
    private static final int[][] LINES = {
        {0, 1, 2}, {3, 4, 5}, {6, 7, 8},
        {0, 3, 6}, {1, 4, 7}, {2, 5, 8},
        {0, 4, 8}, {2, 4, 6},
    };

    /** The centre is worth the most, then the corners, then the sides. */
    private static final int[] BEST_FIRST = {4, 0, 2, 6, 8, 1, 3, 5, 7};

    private Rules() {}

    /** The three squares that won, or null when nobody has. */
    @JSExport
    public static int[] winningLine(String board) {
        for (int[] line : LINES) {
            char first = board.charAt(line[0]);
            if (first != '.' && first == board.charAt(line[1]) && first == board.charAt(line[2])) {
                return line;
            }
        }
        return null;
    }

    /** True when the board is full and nobody has won. */
    @JSExport
    public static boolean isTie(String board) {
        return board.indexOf('.') < 0 && winningLine(board) == null;
    }

    /** The square the computer picks: win now, else stop the other player from winning, else the best one left. */
    @JSExport
    public static int pickSquare(String board, String me) {
        String other = me.equals("X") ? "O" : "X";
        for (String player : new String[] {me, other}) {
            for (int square = 0; square < 9; square++) {
                if (board.charAt(square) == '.' && winningLine(place(board, square, player)) != null) {
                    return square;
                }
            }
        }
        for (int square : BEST_FIRST) {
            if (board.charAt(square) == '.') {
                return square;
            }
        }
        return -1;
    }

    /** The board with one more piece on it. */
    @JSExport
    public static String place(String board, int square, String player) {
        return board.substring(0, square) + player + board.substring(square + 1);
    }
}
