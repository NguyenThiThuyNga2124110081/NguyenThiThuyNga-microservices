package com.example.doctorservice.service;

import com.example.doctorservice.dto.DoctorScheduleRequest;
import com.example.doctorservice.dto.DoctorScheduleResponse;
import com.example.doctorservice.entity.Doctor;
import com.example.doctorservice.entity.DoctorSchedule;
import com.example.doctorservice.exception.BusinessException;
import com.example.doctorservice.exception.DuplicateResourceException;
import com.example.doctorservice.exception.ResourceNotFoundException;
import com.example.doctorservice.repository.DoctorRepository;
import com.example.doctorservice.repository.DoctorScheduleRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class DoctorScheduleService {

    private final DoctorScheduleRepository scheduleRepository;
    private final DoctorRepository doctorRepository;

    public DoctorScheduleService(DoctorScheduleRepository scheduleRepository, DoctorRepository doctorRepository) {
        this.scheduleRepository = scheduleRepository;
        this.doctorRepository = doctorRepository;
    }

    public DoctorScheduleResponse toResponse(DoctorSchedule s) {
        return new DoctorScheduleResponse(
                s.getId(),
                s.getDoctorId(),
                s.getWorkDate(),
                s.getShift(),
                s.getStartTime(),
                s.getEndTime(),
                s.getMaxPatients(),
                s.getBookedPatients(),
                s.getStatus(),
                s.getRoomNumber(),
                s.getCreatedAt(),
                s.getUpdatedAt()
        );
    }

    private void validateTimeAndOverlap(Long excludeScheduleId, DoctorScheduleRequest req) {
        if (req.startTime() != null && req.endTime() != null && !req.startTime().isBefore(req.endTime())) {
            throw new BusinessException("Giờ bắt đầu phải trước giờ kết thúc", HttpStatus.BAD_REQUEST);
        }
        List<DoctorSchedule> sameDaySchedules = scheduleRepository.findByDoctorIdAndWorkDate(req.doctorId(), req.workDate());
        for (DoctorSchedule existing : sameDaySchedules) {
            if (excludeScheduleId != null && excludeScheduleId.equals(existing.getId())) {
                continue;
            }
            if (req.shift() != null && existing.getShift() != null && req.shift().equalsIgnoreCase(existing.getShift())) {
                throw new DuplicateResourceException("Bác sĩ đã có lịch làm việc ca " + req.shift() + " ngày " + req.workDate());
            }
            if (req.startTime() != null && req.endTime() != null
                    && existing.getStartTime() != null && existing.getEndTime() != null
                    && req.startTime().isBefore(existing.getEndTime())
                    && req.endTime().isAfter(existing.getStartTime())) {
                throw new DuplicateResourceException("Bác sĩ đã có lịch làm việc trùng khung giờ (" + existing.getStartTime() + " - " + existing.getEndTime() + ") ngày " + req.workDate());
            }
        }
    }

    @Transactional(readOnly = true)
    public List<DoctorScheduleResponse> getAll() {
        return scheduleRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public DoctorScheduleResponse getById(Long id) {
        DoctorSchedule schedule = scheduleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lịch khám với ID: " + id));
        return toResponse(schedule);
    }

    @Transactional(readOnly = true)
    public DoctorSchedule getEntityById(Long id) {
        return scheduleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lịch khám với ID: " + id));
    }

    @Transactional(readOnly = true)
    public List<DoctorScheduleResponse> getByDoctorId(Long doctorId) {
        return scheduleRepository.findByDoctorId(doctorId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<DoctorScheduleResponse> getByWorkDate(LocalDate workDate) {
        return scheduleRepository.findByWorkDate(workDate).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<DoctorScheduleResponse> getAvailableByDoctorId(Long doctorId) {
        return scheduleRepository.findByDoctorId(doctorId).stream()
                .filter(s -> s.getWorkDate() == null || !s.getWorkDate().isBefore(LocalDate.now()))
                .filter(s -> "AVAILABLE".equalsIgnoreCase(s.getStatus()))
                .filter(s -> s.getBookedPatients() < s.getMaxPatients())
                .map(this::toResponse)
                .toList();
    }

    public DoctorScheduleResponse create(DoctorScheduleRequest req) {
        Doctor doctor = doctorRepository.findById(req.doctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bác sĩ với ID: " + req.doctorId()));
        if (!Boolean.TRUE.equals(doctor.getIsActive())) {
            throw new BusinessException("Bác sĩ hiện không hoạt động, không thể tạo lịch khám", HttpStatus.BAD_REQUEST);
        }
        validateTimeAndOverlap(null, req);

        DoctorSchedule schedule = new DoctorSchedule(
                null,
                req.doctorId(),
                req.workDate(),
                req.shift(),
                req.startTime(),
                req.endTime(),
                req.maxPatients(),
                0,
                (req.status() != null && !req.status().isBlank()) ? req.status() : "AVAILABLE",
                req.roomNumber()
        );
        DoctorSchedule saved = scheduleRepository.save(schedule);
        return toResponse(saved);
    }

    public DoctorScheduleResponse update(Long id, DoctorScheduleRequest req) {
        DoctorSchedule existing = getEntityById(id);

        if (!req.doctorId().equals(existing.getDoctorId())) {
            doctorRepository.findById(req.doctorId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bác sĩ với ID: " + req.doctorId()));
            existing.setDoctorId(req.doctorId());
        }
        validateTimeAndOverlap(id, req);

        existing.setWorkDate(req.workDate());
        existing.setShift(req.shift());
        existing.setStartTime(req.startTime());
        existing.setEndTime(req.endTime());
        if (req.maxPatients() != null) {
            existing.setMaxPatients(req.maxPatients());
        }
        if (req.status() != null && !req.status().isBlank()) {
            existing.setStatus(req.status());
        }
        existing.setRoomNumber(req.roomNumber());

        return toResponse(scheduleRepository.save(existing));
    }

    public DoctorScheduleResponse bookSlot(Long scheduleId) {
        DoctorSchedule s = getEntityById(scheduleId);
        if (s.getWorkDate() != null && s.getWorkDate().isBefore(LocalDate.now())) {
            throw new BusinessException("Lịch khám ngày " + s.getWorkDate() + " đã hết hạn, không thể đặt lịch", HttpStatus.BAD_REQUEST);
        }
        if (!"AVAILABLE".equalsIgnoreCase(s.getStatus())) {
            throw new BusinessException("Lịch khám này không còn khả dụng hoặc đã hết chỗ (Trạng thái: " + s.getStatus() + ")", HttpStatus.CONFLICT);
        }
        if (s.getBookedPatients() >= s.getMaxPatients()) {
            s.setStatus("FULL");
            scheduleRepository.save(s);
            throw new BusinessException("Lịch khám đã đạt số lượng tối đa (" + s.getMaxPatients() + " bệnh nhân)", HttpStatus.CONFLICT);
        }

        s.setBookedPatients(s.getBookedPatients() + 1);
        if (s.getBookedPatients() >= s.getMaxPatients()) {
            s.setStatus("FULL");
        }
        return toResponse(scheduleRepository.save(s));
    }

    public DoctorScheduleResponse releaseSlot(Long scheduleId) {
        DoctorSchedule s = getEntityById(scheduleId);
        if (s.getBookedPatients() > 0) {
            s.setBookedPatients(s.getBookedPatients() - 1);
        }
        if ("FULL".equalsIgnoreCase(s.getStatus()) && s.getBookedPatients() < s.getMaxPatients()) {
            s.setStatus("AVAILABLE");
        }
        return toResponse(scheduleRepository.save(s));
    }

    public void delete(Long id) {
        DoctorSchedule s = getEntityById(id);
        if (s.getBookedPatients() != null && s.getBookedPatients() > 0) {
            throw new BusinessException("Không thể xóa ca trực đã có bệnh nhân đặt lịch (" + s.getBookedPatients() + " lượt đặt)");
        }
        scheduleRepository.delete(s);
    }
}
