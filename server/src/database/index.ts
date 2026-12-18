import { Sequelize, DataTypes, Model } from "sequelize";
import { env } from "../config/env.js";

export const sequelize = new Sequelize(
  env.database.name,
  env.database.user,
  env.database.password,
  {
    host: env.database.host,
    port: env.database.port,
    dialect: "mariadb",
    logging: false,
    pool: { max: 10, min: 0, idle: 10000 },
    timezone: "+05:30",
  },
);

export class User extends Model {
  declare id: number;
  declare email: string;
  declare passwordHash: string;
  declare role: "SUPER_ADMIN" | "HR_ADMIN" | "MANAGER" | "EMPLOYEE";
  declare name: string;
  declare active: boolean;
}
User.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    email: { type: DataTypes.STRING(191), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING(255), allowNull: false },
    role: {
      type: DataTypes.ENUM("SUPER_ADMIN", "HR_ADMIN", "MANAGER", "EMPLOYEE"),
      allowNull: false,
    },
    name: { type: DataTypes.STRING(150), allowNull: false },
    active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  {
    sequelize,
    modelName: "user",
    tableName: "users",
    underscored: true,
    timestamps: true,
    paranoid: true,
  },
);

export class UserTourProgress extends Model {
  declare userId: number;
  declare completedAt: Date | null;
}
UserTourProgress.init(
  {
    userId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false,
      references: { model: "users", key: "id" },
      onDelete: "CASCADE",
    },
    completedAt: { type: DataTypes.DATE, allowNull: true },
  },
  {
    sequelize,
    modelName: "userTourProgress",
    tableName: "user_tour_progress",
    underscored: true,
    timestamps: true,
  },
);

export class Employee extends Model {
  declare id: number;
  declare employeeCode: string;
  declare firstName: string;
  declare lastName: string;
  declare email: string;
  declare phone: string | null;
  declare department: string;
  declare designation: string;
  declare status: "Active" | "On leave" | "Inactive";
  declare joiningDate: string;
  declare reportingManager: string | null;
}
Employee.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    employeeCode: {
      type: DataTypes.STRING(30),
      allowNull: false,
      unique: true,
    },
    firstName: { type: DataTypes.STRING(80), allowNull: false },
    lastName: { type: DataTypes.STRING(80), allowNull: false },
    email: { type: DataTypes.STRING(191), allowNull: false, unique: true },
    phone: { type: DataTypes.STRING(30), allowNull: true },
    department: { type: DataTypes.STRING(80), allowNull: false },
    designation: { type: DataTypes.STRING(80), allowNull: false },
    status: {
      type: DataTypes.ENUM("Active", "On leave", "Inactive"),
      allowNull: false,
      defaultValue: "Active",
    },
    joiningDate: { type: DataTypes.DATEONLY, allowNull: false },
    reportingManager: { type: DataTypes.STRING(150), allowNull: true },
  },
  {
    sequelize,
    modelName: "employee",
    tableName: "employees",
    underscored: true,
    timestamps: true,
    paranoid: true,
  },
);

export class Department extends Model {
  declare id: number;
  declare name: string;
  declare head: string | null;
  declare active: boolean;
}
Department.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(80), allowNull: false, unique: true },
    head: { type: DataTypes.STRING(150), allowNull: true },
    active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  {
    sequelize,
    modelName: "department",
    tableName: "departments",
    underscored: true,
    timestamps: true,
    paranoid: true,
  },
);

export class Attendance extends Model {
  declare id: number;
  declare employeeId: number;
  declare date: string;
  declare clockIn: Date | null;
  declare clockOut: Date | null;
  declare status: string;
  declare workingMinutes: number;
}
Attendance.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    employeeId: { type: DataTypes.INTEGER, allowNull: false },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    clockIn: { type: DataTypes.DATE, allowNull: true },
    clockOut: { type: DataTypes.DATE, allowNull: true },
    status: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: "Present",
    },
    workingMinutes: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    sequelize,
    modelName: "attendance",
    tableName: "attendance_records",
    underscored: true,
    timestamps: true,
    indexes: [{ unique: true, fields: ["employee_id", "date"] }],
  },
);

export class LeaveRequest extends Model {
  declare id: number;
  declare employeeId: number;
  declare leaveType: string;
  declare startDate: string;
  declare endDate: string;
  declare reason: string;
  declare status: string;
}
LeaveRequest.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    employeeId: { type: DataTypes.INTEGER, allowNull: false },
    leaveType: { type: DataTypes.STRING(50), allowNull: false },
    startDate: { type: DataTypes.DATEONLY, allowNull: false },
    endDate: { type: DataTypes.DATEONLY, allowNull: false },
    reason: { type: DataTypes.STRING(500), allowNull: false },
    status: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: "Pending manager approval",
    },
  },
  {
    sequelize,
    modelName: "leaveRequest",
    tableName: "leave_requests",
    underscored: true,
    timestamps: true,
  },
);

export class AuditLog extends Model {}
AuditLog.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    actorUserId: { type: DataTypes.INTEGER, allowNull: true },
    action: { type: DataTypes.STRING(100), allowNull: false },
    resourceType: { type: DataTypes.STRING(100), allowNull: false },
    resourceId: { type: DataTypes.STRING(100), allowNull: true },
    changes: { type: DataTypes.JSON, allowNull: true },
    requestId: { type: DataTypes.STRING(100), allowNull: true },
  },
  {
    sequelize,
    modelName: "auditLog",
    tableName: "audit_logs",
    underscored: true,
    timestamps: true,
    updatedAt: false,
  },
);

export class ModuleRecord extends Model {
  declare id: number;
  declare module: string;
  declare title: string;
  declare status: string;
  declare details: Record<string, unknown>;
}
ModuleRecord.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    module: { type: DataTypes.STRING(80), allowNull: false },
    title: { type: DataTypes.STRING(191), allowNull: false },
    status: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: "Active",
    },
    details: { type: DataTypes.JSON, allowNull: false, defaultValue: {} },
  },
  {
    sequelize,
    modelName: "moduleRecord",
    tableName: "module_records",
    underscored: true,
    timestamps: true,
    indexes: [{ fields: ["module"] }],
  },
);

Employee.hasMany(Attendance, { foreignKey: "employeeId", sourceKey: "id" });
