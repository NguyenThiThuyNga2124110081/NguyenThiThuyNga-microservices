package com.example.billingservice;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

import java.util.function.Supplier;

@SpringBootApplication
@EnableScheduling
public class BillingServiceApplication {

    public static void main(String[] args) {
        loadDotenv();
        SpringApplication.run(BillingServiceApplication.class, args);
    }

    private static void loadDotenv() {
        applyDotenv(tryLoad(() -> Dotenv.configure().ignoreIfMissing().load()));
        applyDotenv(tryLoad(() -> Dotenv.configure().directory("backend/billing-service").ignoreIfMissing().load()));
        applyDotenv(tryLoad(() -> Dotenv.configure().directory("../").ignoreIfMissing().load()));
    }

    private static Dotenv tryLoad(Supplier<Dotenv> supplier) {
        try { return supplier.get(); } catch (Exception ignored) { return null; }
    }

    private static void applyDotenv(Dotenv dotenv) {
        if (dotenv != null) {
            dotenv.entries().forEach(e -> {
                String val = e.getValue();
                if (val != null && !val.trim().isEmpty()) {
                    System.setProperty(e.getKey(), val);
                } else if (System.getProperty(e.getKey()) == null) {
                    System.setProperty(e.getKey(), "");
                }
            });
        }
    }
}
