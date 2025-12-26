package com.example.quiz.config;

import com.example.quiz.entity.MagicLinkPurpose;
import com.example.quiz.repository.MagicLinkPurposeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class EnumDataLoader implements CommandLineRunner {

    @Autowired
    private MagicLinkPurposeRepository magicLinkPurposeRepo;

    @Override
    public void run(String... args) throws Exception {
        // ✅ Magic Link Purpose
        if (magicLinkPurposeRepo.count() == 0) {
            magicLinkPurposeRepo.save(new MagicLinkPurpose("QUIZ_ASSIGNMENT", "Quiz Assignment"));
        } else {
            // Ensure QUIZ_ASSIGNMENT exists even if table is not empty
            if (!magicLinkPurposeRepo.findByPurposeKey("QUIZ_ASSIGNMENT").isPresent()) {
                magicLinkPurposeRepo.save(new MagicLinkPurpose("QUIZ_ASSIGNMENT", "Quiz Assignment"));
            }
        }

        System.out.println("✅ EnumDataLoader: Magic link purposes seeded successfully.");
    }
}

