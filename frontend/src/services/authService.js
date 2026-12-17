/**
 * Dịch vụ giả lập tài khoản đăng nhập tập trung (Mock Authentication - Lab 05 Câu D).
 * Chưa sử dụng Auth Service, Spring Security hoặc JWT ở Giai đoạn 1.
 * Toàn bộ Component chỉ đọc thông tin người dùng hiện tại qua file này để dễ thay thế sau này.
 */

const STORAGE_KEY = "medicare_mock_role";

export const MOCK_ACCOUNTS = [
  {
    id: 1,
    username: "admin",
    fullName: "Quản trị viên",
    role: "Admin",
    roleLabel: "Quản trị viên",
    department: "Ban điều hành MediCare"
  },
  {
    id: 2,
    username: "doctor.an",
    fullName: "BS. CKII Trần Minh An",
    role: "Doctor",
    roleLabel: "Bác sĩ khám bệnh",
    department: "Khoa Nội tổng hợp"
  },
  {
    id: 3,
    username: "pharmacist.thao",
    fullName: "DS. Nguyễn Ngọc Thảo",
    role: "Pharmacist",
    roleLabel: "Dược sĩ quầy thuốc",
    department: "Nhà thuốc MediCare"
  },
  {
    id: 4,
    username: "receptionist.linh",
    fullName: "Nguyễn Ngọc Linh",
    role: "Receptionist",
    roleLabel: "Lễ tân tiếp nhận",
    department: "Quầy tiếp đón"
  },
  {
    id: 5,
    username: "cashier.phuong",
    fullName: "Lê Hoàng Phương",
    role: "Cashier",
    roleLabel: "Thu ngân",
    department: "Quầy thanh toán"
  },
  {
    id: 10,
    username: "patient.an",
    fullName: "Nguyễn Văn An",
    role: "Patient",
    roleLabel: "Bệnh nhân",
    department: "Cổng khách hàng"
  }
];

const mockUser = MOCK_ACCOUNTS[0];
const listeners = new Set();

function readStoredRole() {
  try {
    return typeof sessionStorage !== "undefined" ? sessionStorage.getItem(STORAGE_KEY) : null;
  } catch {
    return null;
  }
}

function writeStoredRole(role) {
  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem(STORAGE_KEY, role);
    }
  } catch {
    // Bỏ qua nếu trình duyệt hạn chế sessionStorage
  }
}

export const getCurrentUser = () => {
  const savedRole = readStoredRole();
  if (!savedRole) {
    return mockUser;
  }
  return MOCK_ACCOUNTS.find((acc) => acc.role === savedRole) || mockUser;
};

export const setCurrentUserByRole = (role) => {
  const selected = MOCK_ACCOUNTS.find((acc) => acc.role === role) || mockUser;
  writeStoredRole(selected.role);
  listeners.forEach((cb) => cb(selected));
  return selected;
};

export const resetMockUser = () => setCurrentUserByRole(mockUser.role);

export const subscribeAuthChange = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
