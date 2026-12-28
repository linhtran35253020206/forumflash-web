package com.forumflash.controller;

import com.forumflash.dto.AuthDtos.*;
import com.forumflash.entity.AppUser;
import com.forumflash.entity.PasswordResetToken;
import com.forumflash.repository.AppUserRepository;
import com.forumflash.repository.PasswordResetTokenRepository;
import com.forumflash.security.JwtService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AppUserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final JavaMailSender mailSender;
    private final boolean exposeDevOtp;
    private final String smtpUser;
    private final SecureRandom random = new SecureRandom();

    public AuthController(
            AppUserRepository userRepository,
            PasswordResetTokenRepository tokenRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            @Autowired(required = false) JavaMailSender mailSender,
            @Value("${app.auth.expose-dev-otp:true}") boolean exposeDevOtp,
            @Value("${spring.mail.username:}") String smtpUser
    ) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.mailSender = mailSender;
        this.exposeDevOtp = exposeDevOtp;
        this.smtpUser = smtpUser;
    }

    @PostMapping("/register")
    public AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        String username = req.username().trim();
        String email = req.email().trim().toLowerCase();

        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Tên đăng nhập đã tồn tại. Vui lòng chọn tên khác!");
        }
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email này đã được đăng ký tài khoản!");
        }

        AppUser user = new AppUser();
        user.setUsername(username);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setFullName(req.fullName().trim());
        user.setAvatarEmoji(req.avatarEmoji() != null && !req.avatarEmoji().isBlank() ? req.avatarEmoji() : "🍡");
        user.setTargetBand(req.targetBand() != null && !req.targetBand().isBlank() ? req.targetBand() : "7.5");
        user.setCurrentBand("0-3.5");
        user.setCefrLevel("A1");
        user.setRole("USER");
        user.setStatus("ACTIVE");
        user.setLastStudyDate(LocalDate.now().toString());
        user.setXp(50);
        user.setSeeds(8);
        user.setWaterDrops(6);
        user.setEloRating(1000);

        AppUser saved = userRepository.save(user);
        String token = jwtService.generateToken(saved.getId(), saved.getEmail(), saved.getRole());
        return new AuthResponse(token, UserDto.from(saved));
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        String idf = req.identifier().trim();
        Optional<AppUser> userOpt = userRepository.findByEmailIgnoreCase(idf);
        if (userOpt.isEmpty()) {
            userOpt = userRepository.findByUsernameIgnoreCase(idf);
        }
        AppUser user = userOpt.orElseThrow(() ->
                new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Tài khoản hoặc mật khẩu không chính xác!"));

        if ("LOCKED".equalsIgnoreCase(user.getStatus())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tài khoản của bạn đã bị khóa bởi Quản trị viên!");
        }

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Tài khoản hoặc mật khẩu không chính xác!");
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        return new AuthResponse(token, UserDto.from(user));
    }

    @GetMapping("/me")
    public UserDto me(@AuthenticationPrincipal AppUser user) {
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập");
        }
        return UserDto.from(user);
    }

    @PutMapping("/profile")
    public UserDto updateProfile(@AuthenticationPrincipal AppUser user, @RequestBody UpdateProfileRequest req) {
        if (user == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập");
        if (req.fullName() != null && !req.fullName().isBlank()) user.setFullName(req.fullName().trim());
        if (req.avatarEmoji() != null && !req.avatarEmoji().isBlank()) user.setAvatarEmoji(req.avatarEmoji().trim());
        if (req.currentBand() != null && !req.currentBand().isBlank()) user.setCurrentBand(req.currentBand().trim());
        if (req.targetBand() != null && !req.targetBand().isBlank()) user.setTargetBand(req.targetBand().trim());
        if (req.cefrLevel() != null && !req.cefrLevel().isBlank()) user.setCefrLevel(req.cefrLevel().trim());
        if (req.dailyGoalCards() != null && req.dailyGoalCards() > 0) user.setDailyGoalCards(req.dailyGoalCards());
        if (req.placementDone() != null) user.setPlacementDone(req.placementDone());

        return UserDto.from(userRepository.save(user));
    }

    @PutMapping("/sync-state")
    public UserDto syncStudyState(@AuthenticationPrincipal AppUser user, @RequestBody SyncStudyStateRequest req) {
        if (user == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập");
        if (req.xp() != null) user.setXp(Math.max(user.getXp(), req.xp()));
        if (req.streak() != null) user.setStreak(req.streak());
        if (req.bestStreak() != null) user.setBestStreak(Math.max(user.getBestStreak(), req.bestStreak()));
        if (req.lastStudyDate() != null) user.setLastStudyDate(req.lastStudyDate());
        if (req.seeds() != null) user.setSeeds(req.seeds());
        if (req.waterDrops() != null) user.setWaterDrops(req.waterDrops());
        if (req.mochiAffection() != null) user.setMochiAffection(req.mochiAffection());
        if (req.totalWordsMastered() != null) user.setTotalWordsMastered(req.totalWordsMastered());
        if (req.cefrLevel() != null && !req.cefrLevel().isBlank()) user.setCefrLevel(req.cefrLevel());
        if (req.currentBand() != null && !req.currentBand().isBlank()) user.setCurrentBand(req.currentBand());
        if (req.placementDone() != null) user.setPlacementDone(req.placementDone());
        if (req.studyStateJson() != null) user.setStudyStateJson(req.studyStateJson());

        return UserDto.from(userRepository.save(user));
    }

    @PostMapping("/change-password")
    public Map<String, Object> changePassword(
            @AuthenticationPrincipal AppUser user,
            @Valid @RequestBody ChangePasswordRequest req
    ) {
        if (user == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập");
        if (!passwordEncoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu hiện tại không đúng!");
        }
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
        return Map.of("success", true, "message", "Đổi mật khẩu thành công!");
    }

    @PostMapping("/forgot-password")
    public Map<String, Object> forgotPassword(@Valid @RequestBody ForgotPasswordRequest req) {
        String email = req.email().trim().toLowerCase();
        AppUser user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy tài khoản nào đăng ký với email này!"));

        String otp = String.format("%06d", random.nextInt(1_000_000));
        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setUserId(user.getId());
        resetToken.setEmail(email);
        resetToken.setOtpCode(otp);
        resetToken.setExpiresAt(LocalDateTime.now().plusMinutes(15));
        resetToken.setUsed(false);
        tokenRepository.save(resetToken);

        boolean emailSent = false;
        if (mailSender != null && smtpUser != null && !smtpUser.isBlank()) {
            try {
                SimpleMailMessage mail = new SimpleMailMessage();
                mail.setTo(email);
                mail.setSubject("[ForumFlash IELTS] Mã xác nhận khôi phục mật khẩu");
                mail.setText("Xin chào " + user.getFullName() + ",\n\nMã OTP đặt lại mật khẩu của bạn là: "
                        + otp + "\nMã có hiệu lực trong 15 phút.\n\nTrân trọng,\nĐội ngũ ForumFlash");
                mailSender.send(mail);
                emailSent = true;
            } catch (Exception ignored) {
                emailSent = false;
            }
        }

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("success", true);
        resp.put("emailSent", emailSent);
        resp.put("message", emailSent
                ? "Mã OTP 6 chữ số đã được gửi tới email của bạn (hiệu lực 15 phút)."
                : "Đã tạo mã OTP khôi phục trong SQL Server (hiệu lực 15 phút).");
        if (exposeDevOtp && !emailSent) {
            resp.put("devOtpCode", otp);
        }
        return resp;
    }

    @PostMapping("/reset-password")
    public Map<String, Object> resetPassword(@Valid @RequestBody ResetPasswordRequest req) {
        String email = req.email().trim().toLowerCase();
        String otp = req.otpCode().trim();

        PasswordResetToken resetToken = tokenRepository
                .findTopByEmailIgnoreCaseAndOtpCodeAndUsedFalseOrderByCreatedAtDesc(email, otp)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Mã OTP không chính xác hoặc đã được sử dụng!"));

        if (resetToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã OTP đã hết hạn (quá 15 phút). Vui lòng yêu cầu mã mới!");
        }

        AppUser user = userRepository.findById(resetToken.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy người dùng"));

        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);

        resetToken.setUsed(true);
        tokenRepository.save(resetToken);

        return Map.of("success", true, "message", "Đặt lại mật khẩu mới thành công! Bạn có thể đăng nhập ngay.");
    }
}
