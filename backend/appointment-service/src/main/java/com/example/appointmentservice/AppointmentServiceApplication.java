package com.example.appointmentservice;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableAsync
@EnableScheduling
public class AppointmentServiceApplication {

	public static void main(String[] args) {
		loadDotenv();
		SpringApplication.run(AppointmentServiceApplication.class, args);
	}

	private static void loadDotenv() {
		applyDotenv(tryLoad(() -> Dotenv.configure().ignoreIfMissing().load()));
		applyDotenv(tryLoad(() -> Dotenv.configure().directory("backend/appointment-service").ignoreIfMissing().load()));
		applyDotenv(tryLoad(() -> Dotenv.configure().directory("../").ignoreIfMissing().load()));
	}

	private static Dotenv tryLoad(java.util.function.Supplier<Dotenv> supplier) {
		try {
			return supplier.get();
		} catch (Exception ignored) {
			return null;
		}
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
