package com.rivulis.costoptimizer.security;

import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Limite les essais de connexion : 5 par e-mail et par adresse IP sur 15 minutes.
 * Les compteurs restent en mémoire : ils repartent à zéro au redémarrage et ne sont pas partagés
 * entre plusieurs serveurs.
 */
@Component
public class LoginAttemptLimiter {

    private static final int MAX_ATTEMPTS = 5;
    private static final Duration WINDOW = Duration.ofMinutes(15);

    private record Attempts(int count, Instant since) {
        boolean expired(Instant now) {
            return since.plus(WINDOW).isBefore(now);
        }
    }

    private final Map<String, Attempts> attempts = new ConcurrentHashMap<>();

    /** Compte un essai avant la vérification du mot de passe ; false si la limite est dépassée. */
    public boolean tryAcquire(String email, String address) {
        Instant now = Instant.now();
        attempts.values().removeIf(a -> a.expired(now));
        Attempts updated = attempts.merge(key(email, address), new Attempts(1, now),
                (old, first) -> new Attempts(Math.min(old.count() + 1, MAX_ATTEMPTS + 1), old.since()));
        return updated.count() <= MAX_ATTEMPTS;
    }

    public void reset(String email, String address) {
        attempts.remove(key(email, address));
    }

    private String key(String email, String address) {
        return email.toLowerCase(Locale.ROOT) + "|" + address;
    }
}
