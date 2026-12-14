package com.example.pharmacyservice;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

import java.io.File;

@SpringBootApplication
@EnableScheduling
public class PharmacyServiceApplication {

    public static void main(String[] args) {
        loadDotenv();
        SpringApplication.run(PharmacyServiceApplication.class, args);
    }

    private static void loadDotenv() {
        File curEnv = new File(".env");
        File subEnv = new File("backend/pharmacy-service/.env");
        String dir = curEnv.exists() ? "." : (subEnv.exists() ? "backend/pharmacy-service" : null);
        if (dir != null) {
            try {
                Dotenv dotenv = Dotenv.configure().directory(dir).ignoreIfMissing().load();
                dotenv.entries().forEach(entry -> {
                    if (System.getProperty(entry.getKey()) == null) {
                        System.setProperty(entry.getKey(), entry.getValue());
                    }
                });
            } catch (Exception ignored) {
            }
        }
    }
}
