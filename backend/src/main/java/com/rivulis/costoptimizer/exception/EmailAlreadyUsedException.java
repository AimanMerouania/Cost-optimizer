package com.rivulis.costoptimizer.exception;

public class EmailAlreadyUsedException extends RuntimeException {

    public EmailAlreadyUsedException() {
        super("Un compte existe déjà avec cet e-mail");
    }
}
