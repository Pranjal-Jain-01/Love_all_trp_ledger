
import { useState } from "react";
import "./EmployeeManagement.css";
import { SlideUp, ScaleIn } from '../../components/animations';

const initialEmployees = [
  {
    id: "EMP-042-001",
    name: "Priya Nair",
    email: "priya.nair@sahyadritrust.org.sim",
    role: "NGO Administrator",
    status: "Active",
  },
  {
    id: "EMP-042-008",
    name: "Arjun Deshmukh",
    email: "arjun.d@sahyadritrust.org.sim",
    role: "Finance Officer",
    status: "Active",
  },
  {
    id: "EMP-042-014",
    name: "Meera Joshi",
    email: "meera.j@sahyadritrust.org.sim",
    role: "Supervisor",
    status: "Active",
  },
  {
    id: "EMP-042-019",
    name: "Vikram Patil",
    email: "vikram.p@sahyadritrust.org.sim",
    role: "Field Worker",
    status: "Inactive",
  },
];

const navigationItems = [
  { label: "Admin Dashboard", icon: "dashboard" },
  { label: "Organisation Profile", icon: "corporate_fare" },
  { label: "Employee Management", icon: "group", active: true },
  { label: "Registration Documents", icon: "description", count: 2 },
  { label: "Programme Management", icon: "folder_open" },
  { label: "Employee Assignments", icon: "assignment_ind" },
];

function EmployeeManagement() {
  const [employees, setEmployees] = useState(initialEmployees);
  const [inviteOpen, setInviteOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    employeeId: "",
    role: "Field Worker",
  });

  const activeEmployees = employees.filter(
    (employee) => employee.status === "Active"
  ).length;

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
  }

  function handleInvite(event) {
    event.preventDefault();

    const fullName = formData.fullName.trim();
    const email = formData.email.trim().toLowerCase();
    const employeeId = formData.employeeId.trim().toUpperCase();

    if (!fullName || !email || !employeeId) {
      setMessage("Please complete all required fields.");
      return;
    }

    const duplicate = employees.some(
      (employee) =>
        employee.id.toLowerCase() === employeeId.toLowerCase() ||
        employee.email.toLowerCase() === email
    );

    if (duplicate) {
      setMessage("Employee ID or email already exists.");
      return;
    }

    const newEmployee = {
      id: employeeId,
      name: fullName,
      email,
      role: formData.role,
      status: "Invited",
    };

    setEmployees((previous) => [...previous, newEmployee]);

    setMessage(
      `Invitation queued for ${employeeId}. (SIMULATED)`
    );

    setFormData({
      fullName: "",
      email: "",
      employeeId: "",
      role: "Field Worker",
    });
  }

  function toggleEmployeeStatus(employeeId) {
    setEmployees((previous) =>
      previous.map((employee) => {
        if (employee.id !== employeeId) {
          return employee;
        }

        return {
          ...employee,
          status:
            employee.status === "Active" ? "Inactive" : "Active",
        };
      })
    );
  }

  function handleSignOut() {
    setMessage("Sign-out will be connected to authentication later.");
  }

  return (
    <SlideUp duration={500} delay={60}>
      <div className="employee-app">
      {/* Mobile backdrop */}
      {mobileMenuOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`employee-sidebar ${
          mobileMenuOpen ? "employee-sidebar-open" : ""
        }`}
      >
        <div>
          <div className="sidebar-brand">
            <div className="brand-icon">
              <span className="material-symbols-outlined">
                account_balance
              </span>
            </div>

            <div>
              <h2>LoveAll Ledger</h2>
              <p>ASIP · Atria Foundation</p>
            </div>
          </div>

          <div className="sidebar-navigation">
            <p className="sidebar-label">NGO Administrator</p>

            <nav aria-label="NGO Administrator navigation">
              {navigationItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  disabled={!item.active}
                  className={`sidebar-link ${
                    item.active ? "sidebar-link-active" : ""
                  }`}
                  title={
                    item.active
                      ? "Current page"
                      : "This page will be added later"
                  }
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span className="material-symbols-outlined">
                    {item.icon}
                  </span>

                  <span>{item.label}</span>

                  {item.count && (
                    <span className="nav-count">{item.count}</span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="organisation-box">
            <p>Active Organisation</p>
            <strong>Sahyadri Rural Trust</strong>
          </div>

          <button
            type="button"
            className="signout-button"
            onClick={handleSignOut}
          >
            <span className="material-symbols-outlined">
              logout
            </span>
            Switch Role / Sign Out
          </button>
        </div>
      </aside>

      {/* Main section */}
      <div className="employee-main-column">
        {/* Header */}
        <header className="employee-header">
          <div className="header-left">
            <button
              type="button"
              className="mobile-menu-button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <span className="material-symbols-outlined">
                menu
              </span>
            </button>

            <div className="breadcrumb">
              <span>NGO Admin</span>
              <span className="material-symbols-outlined">
                chevron_right
              </span>
              <strong>Employee Management</strong>
            </div>
          </div>

          <div className="header-right">
            <span className="simulated-badge">
              SIMULATED DATA
            </span>

            <div className="profile-section">
              <div className="profile-avatar">PN</div>

              <div className="profile-details">
                <strong>Priya Nair</strong>
                <span>NGO Administrator</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="employee-content">
          <div className="page-heading">
            <div>
              <h1>Employee Management</h1>
              <p>
                Invite staff, assign workspace roles, manage Employee
                IDs, and control account activation.
              </p>
            </div>

            <button
              type="button"
              className="primary-button"
              onClick={() => setInviteOpen((previous) => !previous)}
            >
              <span className="material-symbols-outlined">
                person_add
              </span>
              {inviteOpen ? "Hide Invite Form" : "Invite Employee"}
            </button>
          </div>

          {/* Invite form */}
          {inviteOpen && (
            <ScaleIn duration={400} delay={50}>
              <section className="invite-card">
              <div className="invite-heading">
                <h2>Invite New Employee & Assign Role</h2>
                <span>SIMULATED INVITATION</span>
              </div>

              <form onSubmit={handleInvite}>
                <label>
                  Full Name
                  <input
                    type="text"
                    name="fullName"
                    placeholder="e.g. Rohan Kulkarni"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Work Email
                  <input
                    type="email"
                    name="email"
                    placeholder="employee@yourngo.org"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Employee ID
                  <input
                    type="text"
                    name="employeeId"
                    placeholder="e.g. EMP-042-025"
                    value={formData.employeeId}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Assigned Role
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                  >
                    <option>Field Worker</option>
                    <option>Finance Officer</option>
                    <option>Supervisor</option>
                  </select>
                </label>

                <button
                  type="submit"
                  className="primary-button invite-submit"
                >
                  Send Invite
                </button>
              </form>

              <div
                className={`invite-message ${
                  message.includes("queued") ? "message-success" : ""
                }`}
                role="status"
                aria-live="polite"
              >
                {message}
              </div>
            </section>
              </ScaleIn>
          )}

          {/* Employee table */}
          <section className="employee-table-card">
            <div className="table-heading">
              <div>
                <h2>Employee Directory</h2>
                <p>
                  {employees.length} employees · {activeEmployees} active
                </p>
              </div>
            </div>

            <div className="table-scroll">
              <table className="employee-table">
                <thead>
                  <tr>
                    <th>Employee ID</th>
                    <th>Name & Email</th>
                    <th>Role</th>
                    <th>Account Status</th>
                    <th className="actions-heading">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {employees.map((employee, index) => (
                    <tr key={employee.id} className="animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                      <td className="employee-id">
                        {employee.id}
                      </td>

                      <td>
                        <strong className="employee-name">
                          {employee.name}
                        </strong>
                        <span className="employee-email">
                          {employee.email}
                        </span>
                      </td>

                      <td>{employee.role}</td>

                      <td>
                        <span
                          className={`status-badge status-${employee.status.toLowerCase()}`}
                        >
                          {employee.status}
                        </span>
                      </td>

                      <td className="employee-actions">
                        <button
                          type="button"
                          className="view-button"
                          onClick={() => setSelectedEmployee(employee)}
                        >
                          View Details
                        </button>

                        {employee.status !== "Invited" && (
                          <button
                            type="button"
                            className={
                              employee.status === "Active"
                                ? "deactivate-button"
                                : "activate-button"
                            }
                            onClick={() =>
                              toggleEmployeeStatus(employee.id)
                            }
                          >
                            {employee.status === "Active"
                              ? "Deactivate"
                              : "Activate"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <p className="demo-footer">
            LoveAll Transparency Ledger · All displayed employee
            information is simulated.
          </p>
        </main>
      </div>

      {/* Employee details modal */}
      {selectedEmployee && (
        <div className="modal-backdrop">
          <section
            className="employee-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="employee-modal-title"
          >
            <div className="modal-heading">
              <h2 id="employee-modal-title">Employee Details</h2>

              <button
                type="button"
                onClick={() => setSelectedEmployee(null)}
                aria-label="Close employee details"
              >
                <span className="material-symbols-outlined">
                  close
                </span>
              </button>
            </div>

            <p>
              <strong>Name:</strong> {selectedEmployee.name}
            </p>
            <p>
              <strong>Employee ID:</strong> {selectedEmployee.id}
            </p>
            <p>
              <strong>Email:</strong> {selectedEmployee.email}
            </p>
            <p>
              <strong>Role:</strong> {selectedEmployee.role}
            </p>
            <p>
              <strong>Status:</strong> {selectedEmployee.status}
            </p>

            <button
              type="button"
              className="primary-button modal-close"
              onClick={() => setSelectedEmployee(null)}
            >
              Close
            </button>
          </section>
        </div>
      )}
    </div>
    </SlideUp>
  );
}

export default EmployeeManagement;
