import "dotenv/config";
import argon2 from "argon2";
import {
  sequelize,
  Attendance,
  Department,
  Employee,
  LeaveRequest,
  User,
} from "./index.js";

async function seed() {
  await sequelize.authenticate();
  await sequelize.sync();
  const passwordHash = await argon2.hash("PeopleHub!2026");
  const accounts = [
    ["superadmin@peoplehub.local", "SUPER_ADMIN", "Super Administrator"],
    ["hr@peoplehub.local", "HR_ADMIN", "Aisha Kapoor"],
    ["manager@peoplehub.local", "MANAGER", "Arjun Mehta"],
    ["employee@peoplehub.local", "EMPLOYEE", "Riya Sharma"],
  ] as const;
  for (const [email, role, name] of accounts) {
    await User.findOrCreate({
      where: { email },
      defaults: { email, role, name, passwordHash, active: true },
    });
  }

  const departments = [
    "Engineering",
    "Human Resources",
    "Product",
    "Design",
    "Finance",
    "Operations",
  ];
  for (const name of departments)
    await Department.findOrCreate({
      where: { name },
      defaults: { name, active: true },
    });

  const firstNames = [
    "Aarav",
    "Priya",
    "Karthik",
    "Meera",
    "Neha",
    "Rohan",
    "Divya",
    "Vikram",
    "Ananya",
    "Siddharth",
    "Ishita",
    "Arjun",
    "Nisha",
    "Kabir",
    "Tanya",
    "Rahul",
    "Sneha",
    "Aditya",
    "Pooja",
    "Varun",
    "Lakshmi",
    "Dev",
    "Kavya",
    "Nikhil",
    "Rhea",
    "Suresh",
    "Anika",
    "Mohan",
    "Preeti",
    "Kiran",
    "Aditi",
    "Sanjay",
    "Maya",
    "Vishal",
    "Ritu",
    "Ajay",
    "Shreya",
    "Hari",
    "Deepa",
    "Manish",
    "Sonal",
    "Gaurav",
    "Naina",
    "Pranav",
    "Zoya",
    "Yash",
    "Ira",
    "Vivek",
    "Bhavya",
    "Samarth",
  ];
  const designations = [
    "Senior Developer",
    "HR Specialist",
    "Product Manager",
    "UI/UX Designer",
    "Finance Analyst",
    "Operations Lead",
    "Software Engineer",
    "Team Lead",
  ];
  for (let i = 0; i < 50; i++) {
    const name = firstNames[i];
    const last = [
      "Sharma",
      "Iyer",
      "Raj",
      "Nair",
      "Patel",
      "Das",
      "Menon",
      "Rao",
    ][i % 8];
    await Employee.findOrCreate({
      where: { employeeCode: `PH-${1041 + i}` },
      defaults: {
        employeeCode: `PH-${1041 + i}`,
        firstName: name,
        lastName: last,
        email: `${name.toLowerCase()}.${last.toLowerCase()}${i}@peoplehub.local`,
        phone: `+91 98${String(i).padStart(2, "0")} ${String(100000 + i)}`,
        department: departments[i % departments.length],
        designation: designations[i % designations.length],
        status: i === 6 ? "On leave" : i === 7 ? "Inactive" : "Active",
        joiningDate: `202${3 + (i % 3)}-${String((i % 12) + 1).padStart(2, "0")}-12`,
        reportingManager:
          i > 0
            ? firstNames[Math.floor(i / 8) * 8] +
              " " +
              ["Sharma", "Iyer", "Raj", "Nair"][i % 4]
            : null,
      },
    });
  }

  const employees = await Employee.findAll({ limit: 50 });
  for (const employee of employees) {
    const today = new Date();
    for (let daysAgo = 0; daysAgo < 90; daysAgo++) {
      const date = new Date(today);
      date.setDate(today.getDate() - daysAgo);
      if (date.getDay() === 0 || date.getDay() === 6) continue;
      await Attendance.findOrCreate({
        where: {
          employeeId: employee.id,
          date: date.toISOString().slice(0, 10),
        },
        defaults: {
          employeeId: employee.id,
          date: date.toISOString().slice(0, 10),
          status: daysAgo % 17 === 0 ? "Absent" : "Present",
          clockIn:
            daysAgo % 17 === 0 ? null : new Date(date.setHours(9, 5, 0, 0)),
          clockOut:
            daysAgo % 17 === 0 ? null : new Date(date.setHours(18, 10, 0, 0)),
          workingMinutes: daysAgo % 17 === 0 ? 0 : 545,
        },
      });
    }
  }
  await LeaveRequest.findOrCreate({
    where: { employeeId: employees[0].id, startDate: "2026-12-21" },
    defaults: {
      employeeId: employees[0].id,
      leaveType: "Casual leave",
      startDate: "2026-12-21",
      endDate: "2026-12-22",
      reason: "Personal commitment",
      status: "Pending manager approval",
    },
  });
  await sequelize.close();
  console.log(
    "Seeded 50 employees, demo accounts, attendance, departments and a leave request.",
  );
  console.log("Demo password: PeopleHub!2026");
}
seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
