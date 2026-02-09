package com.hrms;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@SpringBootApplication
public class HrmsApplication {

        public static void main(String[] args) {
                SpringApplication.run(HrmsApplication.class, args);
        }

    @Bean
        public WebMvcConfigurer corsConfigurer() {
                return new WebMvcConfigurer() {
                        @Override
                        public void addCorsMappings(CorsRegistry registry) {
                                registry.addMapping("/**")
                        .allowedOrigins("*") // Allow all for dev, or specific frontend origin
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
                        .allowedHeaders("*");
                        }
                };
    }

    @Bean
    public org.springframework.boot.CommandLineRunner demo(com.hrms.repository.UserRepository userRepository, 
                                                           com.hrms.repository.EmployeeRepository employeeRepository,
                                                           com.hrms.repository.AttendanceRepository attendanceRepository) {
        return (args) -> {
            if (userRepository.count() == 0) {
                com.hrms.model.User admin = new com.hrms.model.User();
                admin.setUsername("admin");
                admin.setPassword("admin");
                admin.setRole("ADMIN");
                userRepository.save(admin);

                com.hrms.model.User empUser = new com.hrms.model.User();
                empUser.setUsername("john");
                empUser.setPassword("password");
                empUser.setRole("EMPLOYEE");
                userRepository.save(empUser);

                com.hrms.model.Employee emp = new com.hrms.model.Employee();
                emp.setUserId(empUser.getId());
                emp.setFirstName("John");
                emp.setLastName("Doe");
                emp.setEmail("john@example.com");
                emp.setDepartment("Engineering");
                emp.setDesignation("Developer");
                emp.setDateOfJoining(java.time.LocalDate.now());
                employeeRepository.save(emp);
                
                com.hrms.model.Attendance att = new com.hrms.model.Attendance();
                att.setEmployeeId(emp.getId());
                att.setDate(java.time.LocalDate.now().minusDays(1));
                att.setCheckIn(java.time.LocalDateTime.now().minusDays(1).withHour(9));
                att.setCheckOut(java.time.LocalDateTime.now().minusDays(1).withHour(18));
                att.setStatus("PRESENT");
                attendanceRepository.save(att);
            }
        };
    }
}
