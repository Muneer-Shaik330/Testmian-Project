package com.testmian.quiz_app.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.util.*;

@Service
public class FaceRecognitionService {

    private static final Logger log = LoggerFactory.getLogger(FaceRecognitionService.class);
    
    // Threshold for face matching (0-100, where 100 is perfect match)
    private static final double FACE_MATCH_THRESHOLD = 70.0;
    
    // Similarity threshold for histogram comparison (lowered to 0.55 for better mismatch detection)
    private static final double HISTOGRAM_SIMILARITY_THRESHOLD = 0.55;

    /**
     * Compare two images for face similarity
     * Uses histogram comparison as a fast face matching approach
     * 
     * @param initialImagePath Path to initial snapshot
     * @param currentImagePath Path to current periodic snapshot
     * @return FaceMatchResult containing match status and confidence score
     */
    public FaceMatchResult compareFaces(String initialImagePath, String currentImagePath) {
        log.error("!!! FaceRecognitionService.compareFaces CALLED - initial={}, current={}", initialImagePath, currentImagePath);
        try {
            log.info("Starting face comparison: initial={}, current={}", initialImagePath, currentImagePath);
            
            // Load images
            BufferedImage initialImage = loadImage(initialImagePath);
            BufferedImage currentImage = loadImage(currentImagePath);
            
            if (initialImage == null || currentImage == null) {
                log.warn("Failed to load one or both images for comparison");
                return new FaceMatchResult(false, 0.0, "Failed to load images for comparison");
            }
            
            // Calculate histogram similarity (simple but effective)
            double similarity = calculateHistogramSimilarity(initialImage, currentImage);
            
            log.info("Face comparison result: similarity={}, threshold={}", similarity, HISTOGRAM_SIMILARITY_THRESHOLD);
            
            boolean isMatch = similarity >= HISTOGRAM_SIMILARITY_THRESHOLD;
            
            return new FaceMatchResult(
                isMatch,
                similarity * 100, // Convert to percentage
                isMatch ? "Face match confirmed" : "Face mismatch detected"
            );
            
        } catch (Exception e) {
            log.error("!!! EXCEPTION in FaceRecognitionService.compareFaces: {}", e.getMessage(), e);
            return new FaceMatchResult(false, 0.0, "Error: " + e.getMessage());
        }
    }

    /**
     * Compare face from base64 encoded image string
     * 
     * @param initialImagePath Path to initial snapshot file
     * @param currentImageBase64 Base64 encoded current image
     * @return FaceMatchResult with match status
     */
    public FaceMatchResult compareFacesWithBase64(String initialImagePath, String currentImageBase64) {
        try {
            log.info("Starting face comparison with base64 image: initial={}", initialImagePath);
            
            // Load initial image from file
            BufferedImage initialImage = loadImage(initialImagePath);
            if (initialImage == null) {
                log.warn("Failed to load initial image");
                return new FaceMatchResult(false, 0.0, "Failed to load initial image");
            }
            
            // Decode and load current image from base64
            BufferedImage currentImage = decodeBase64Image(currentImageBase64);
            if (currentImage == null) {
                log.warn("Failed to decode current image from base64");
                return new FaceMatchResult(false, 0.0, "Failed to decode current image");
            }
            
            // Calculate similarity
            double similarity = calculateHistogramSimilarity(initialImage, currentImage);
            
            log.info("Face comparison result (base64): similarity={}, threshold={}", 
                    similarity, HISTOGRAM_SIMILARITY_THRESHOLD);
            
            boolean isMatch = similarity >= HISTOGRAM_SIMILARITY_THRESHOLD;
            
            return new FaceMatchResult(
                isMatch,
                similarity * 100,
                isMatch ? "Face match confirmed" : "Face mismatch detected"
            );
            
        } catch (Exception e) {
            log.error("Error comparing faces with base64: {}", e.getMessage(), e);
            return new FaceMatchResult(false, 0.0, "Error: " + e.getMessage());
        }
    }

    /**
     * Load image from file path
     */
    private BufferedImage loadImage(String imagePath) {
        try {
            File imageFile = new File(imagePath);
            if (!imageFile.exists()) {
                log.warn("Image file not found: {}", imagePath);
                return null;
            }
            
            BufferedImage image = ImageIO.read(imageFile);
            if (image == null) {
                log.warn("Failed to read image: {}", imagePath);
                return null;
            }
            
            log.debug("Image loaded successfully: {}, dimensions: {}x{}", 
                    imagePath, image.getWidth(), image.getHeight());
            return image;
            
        } catch (Exception e) {
            log.error("Error loading image {}: {}", imagePath, e.getMessage(), e);
            return null;
        }
    }

    /**
     * Decode base64 image string to BufferedImage
     */
    private BufferedImage decodeBase64Image(String base64Image) {
        try {
            // Remove data URL prefix if present
            String imageData = base64Image;
            if (base64Image.contains(",")) {
                imageData = base64Image.split(",")[1];
            }
            
            // Decode base64
            byte[] decodedBytes = Base64.getDecoder().decode(imageData);
            ByteArrayInputStream bis = new ByteArrayInputStream(decodedBytes);
            
            BufferedImage image = ImageIO.read(bis);
            if (image == null) {
                log.warn("Failed to decode image from base64");
                return null;
            }
            
            log.debug("Base64 image decoded successfully, dimensions: {}x{}", 
                    image.getWidth(), image.getHeight());
            return image;
            
        } catch (Exception e) {
            log.error("Error decoding base64 image: {}", e.getMessage(), e);
            return null;
        }
    }

    /**
     * Calculate histogram similarity between two images
     * Uses color histogram comparison for fast face matching
     */
    private double calculateHistogramSimilarity(BufferedImage img1, BufferedImage img2) {
        try {
            // Resize images to standard size for comparison (reduces computation)
            BufferedImage resized1 = resizeImage(img1, 100, 100);
            BufferedImage resized2 = resizeImage(img2, 100, 100);
            
            // Calculate RGB histograms
            int[] hist1R = getHistogram(resized1, 0); // Red
            int[] hist1G = getHistogram(resized1, 1); // Green
            int[] hist1B = getHistogram(resized1, 2); // Blue
            
            int[] hist2R = getHistogram(resized2, 0);
            int[] hist2G = getHistogram(resized2, 1);
            int[] hist2B = getHistogram(resized2, 2);
            
            // Calculate correlation coefficient for each channel
            double correlationR = calculateCorrelation(hist1R, hist2R);
            double correlationG = calculateCorrelation(hist1G, hist2G);
            double correlationB = calculateCorrelation(hist1B, hist2B);
            
            // Average similarity across all channels
            double averageSimilarity = (correlationR + correlationG + correlationB) / 3.0;
            
            log.debug("Histogram similarity - R: {}, G: {}, B: {}, Average: {}", 
                    String.format("%.2f", correlationR), 
                    String.format("%.2f", correlationG), 
                    String.format("%.2f", correlationB),
                    String.format("%.2f", averageSimilarity));
            
            return averageSimilarity;
            
        } catch (Exception e) {
            log.error("Error calculating histogram similarity: {}", e.getMessage(), e);
            return 0.0;
        }
    }

    /**
     * Resize image to target dimensions
     */
    private BufferedImage resizeImage(BufferedImage original, int width, int height) {
        BufferedImage resized = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        java.awt.Graphics2D g2d = resized.createGraphics();
        g2d.drawImage(original, 0, 0, width, height, null);
        g2d.dispose();
        return resized;
    }

    /**
     * Get histogram for a specific color channel (0=Red, 1=Green, 2=Blue)
     */
    private int[] getHistogram(BufferedImage image, int channel) {
        int[] histogram = new int[256];
        
        for (int y = 0; y < image.getHeight(); y++) {
            for (int x = 0; x < image.getWidth(); x++) {
                int rgb = image.getRGB(x, y);
                int value;
                
                switch (channel) {
                    case 0: // Red
                        value = (rgb >> 16) & 0xFF;
                        break;
                    case 1: // Green
                        value = (rgb >> 8) & 0xFF;
                        break;
                    case 2: // Blue
                        value = rgb & 0xFF;
                        break;
                    default:
                        value = 0;
                }
                
                histogram[value]++;
            }
        }
        
        return histogram;
    }

    /**
     * Calculate Pearson correlation coefficient between two histograms
     */
    private double calculateCorrelation(int[] hist1, int[] hist2) {
        // Normalize histograms
        double[] norm1 = normalizeHistogram(hist1);
        double[] norm2 = normalizeHistogram(hist2);
        
        // Calculate mean
        double mean1 = Arrays.stream(norm1).average().orElse(0.0);
        double mean2 = Arrays.stream(norm2).average().orElse(0.0);
        
        // Calculate covariance and standard deviations
        double covariance = 0.0;
        double variance1 = 0.0;
        double variance2 = 0.0;
        
        for (int i = 0; i < norm1.length; i++) {
            double diff1 = norm1[i] - mean1;
            double diff2 = norm2[i] - mean2;
            covariance += diff1 * diff2;
            variance1 += diff1 * diff1;
            variance2 += diff2 * diff2;
        }
        
        // Calculate correlation
        double denominator = Math.sqrt(variance1 * variance2);
        if (denominator == 0.0) {
            return 0.0;
        }
        
        double correlation = covariance / denominator;
        
        // Convert from [-1, 1] range to [0, 1] range
        return (correlation + 1.0) / 2.0;
    }

    /**
     * Normalize histogram to 0-1 range
     */
    private double[] normalizeHistogram(int[] histogram) {
        double[] normalized = new double[histogram.length];
        int sum = Arrays.stream(histogram).sum();
        
        if (sum == 0) {
            return normalized;
        }
        
        for (int i = 0; i < histogram.length; i++) {
            normalized[i] = (double) histogram[i] / sum;
        }
        
        return normalized;
    }

    /**
     * Result class for face matching
     */
    public static class FaceMatchResult {
        public boolean isMatch;
        public double confidenceScore; // 0-100
        public String message;

        public FaceMatchResult(boolean isMatch, double confidenceScore, String message) {
            this.isMatch = isMatch;
            this.confidenceScore = confidenceScore;
            this.message = message;
        }

        @Override
        public String toString() {
            return String.format("FaceMatchResult{isMatch=%s, confidence=%.2f%%, message='%s'}", 
                    isMatch, confidenceScore, message);
        }
    }
}
