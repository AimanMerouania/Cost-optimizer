package com.rivulis.costoptimizer.exception;

public class TooManyAttemptsException extends RuntimeException {

    public TooManyAttemptsException() {
        super("Trop d'essais. Réessayez dans 15 minutes.");
    }
}
