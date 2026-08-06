import { useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050';

function UserDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('prospects'); // 'prospects' | 'customers' | 'users'
  const [prospects, setProspects] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [stages, setStages] = useState([]);

  const [loadingProspects, setLoadingProspects] = useState(true);
  const [loadingCustomers, setLoadingCustomers] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [error, setError] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  // Prospects Pagination & Sorting State
  const [prospectsPage, setProspectsPage] = useState(1);
  const [prospectsLimit, setProspectsLimit] = useState(10);
  const [prospectsSortBy, setProspectsSortBy] = useState('createdAt');
  const [prospectsOrder, setProspectsOrder] = useState('desc');
  const [prospectsTotalPages, setProspectsTotalPages] = useState(1);
  const [prospectsTotalItems, setProspectsTotalItems] = useState(0);

  // Customers Pagination & Sorting State
  const [customersPage, setCustomersPage] = useState(1);
  const [customersLimit, setCustomersLimit] = useState(10);
  const [customersSortBy, setCustomersSortBy] = useState('createdAt');
  const [customersOrder, setCustomersOrder] = useState('desc');
  const [customersTotalPages, setCustomersTotalPages] = useState(1);
  const [customersTotalItems, setCustomersTotalItems] = useState(0);

  // User CRUD Modal State
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userFormData, setUserFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phoneNumber: '',
    roleId: '',
  });
  const [userFormError, setUserFormError] = useState('');
  const [userSubmitting, setUserSubmitting] = useState(false);

  // Prospect CRUD Modal State
  const [showProspectModal, setShowProspectModal] = useState(false);
  const [editingProspect, setEditingProspect] = useState(null);
  const [prospectFormData, setProspectFormData] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    location: '',
    stageId: '',
    managedBy: '',
  });
  const [prospectFormError, setProspectFormError] = useState('');
  const [prospectSubmitting, setProspectSubmitting] = useState(false);

  const isManager = user?.role?.toLowerCase() === 'sale manager';

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const fetchProspectsAndStages = async (overridePage, overrideLimit, overrideSortBy, overrideOrder) => {
    setLoadingProspects(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const page = overridePage !== undefined ? overridePage : prospectsPage;
      const limit = overrideLimit !== undefined ? overrideLimit : prospectsLimit;
      const sortBy = overrideSortBy !== undefined ? overrideSortBy : prospectsSortBy;
      const order = overrideOrder !== undefined ? overrideOrder : prospectsOrder;

      const [prospectsRes, stagesRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/prospects`, {
          headers,
          params: { page, limit, sortBy, order },
        }),
        axios.get(`${API_BASE_URL}/api/stages`, { headers }),
      ]);

      setProspects(prospectsRes.data.prospects || []);
      setProspectsTotalPages(prospectsRes.data.totalPages || 1);
      setProspectsTotalItems(prospectsRes.data.totalItems || prospectsRes.data.count || 0);
      setStages(stagesRes.data.stages || []);
    } catch (err) {
      console.error('Failed to fetch prospects or stages:', err);
      setError(err.response?.data?.message || 'Failed to load prospects.');
    } finally {
      setLoadingProspects(false);
    }
  };

  const fetchCustomers = async (overridePage, overrideLimit, overrideSortBy, overrideOrder) => {
    setLoadingCustomers(true);
    try {
      const token = localStorage.getItem('token');
      const page = overridePage !== undefined ? overridePage : customersPage;
      const limit = overrideLimit !== undefined ? overrideLimit : customersLimit;
      const sortBy = overrideSortBy !== undefined ? overrideSortBy : customersSortBy;
      const order = overrideOrder !== undefined ? overrideOrder : customersOrder;

      const response = await axios.get(`${API_BASE_URL}/api/customers`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { page, limit, sortBy, order },
      });
      setCustomers(response.data.customers || []);
      setCustomersTotalPages(response.data.totalPages || 1);
      setCustomersTotalItems(response.data.totalItems || response.data.count || 0);
    } catch (err) {
      console.error('Failed to fetch customers:', err);
    } finally {
      setLoadingCustomers(false);
    }
  };

  const fetchUsersAndRoles = async () => {
    if (!isManager) return;
    setLoadingUsers(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [usersRes, rolesRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/users`, { headers }),
        axios.get(`${API_BASE_URL}/api/roles`, { headers }),
      ]);

      setUsers(usersRes.data.users || []);
      setRoles(rolesRes.data.roles || []);
    } catch (err) {
      console.error('Failed to fetch users or roles:', err);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchProspectsAndStages();
  }, [prospectsPage, prospectsLimit, prospectsSortBy, prospectsOrder]);

  useEffect(() => {
    fetchCustomers();
  }, [customersPage, customersLimit, customersSortBy, customersOrder]);

  useEffect(() => {
    if (isManager) {
      fetchUsersAndRoles();
    }
  }, [isManager]);

  const handleProspectSort = (field) => {
    if (prospectsSortBy === field) {
      setProspectsOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setProspectsSortBy(field);
      setProspectsOrder('asc');
    }
    setProspectsPage(1);
  };

  const handleCustomerSort = (field) => {
    if (customersSortBy === field) {
      setCustomersOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setCustomersSortBy(field);
      setCustomersOrder('asc');
    }
    setCustomersPage(1);
  };

  const renderSortArrow = (field, currentSortBy, currentOrder) => {
    if (currentSortBy !== field) return <span className="sort-arrow inactive">↕</span>;
    return <span className="sort-arrow active">{currentOrder === 'asc' ? '▲' : '▼'}</span>;
  };

  const renderPagination = (currentPage, totalPages, totalItems, limit, onPageChange, onLimitChange) => {
    if (totalItems === 0) return null;
    return (
      <div className="pagination-bar">
        <div className="pagination-info">
          Showing {(currentPage - 1) * limit + 1} to {Math.min(currentPage * limit, totalItems)} of {totalItems} entries
        </div>
        <div className="pagination-controls">
          <label className="limit-selector">
            Rows per page:
            <select
              value={limit}
              onChange={(e) => {
                onLimitChange(Number(e.target.value));
                onPageChange(1);
              }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </label>
          <div className="page-buttons">
            <button
              className="page-btn"
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
            >
              ◀ Prev
            </button>
            <span className="page-number">
              Page {currentPage} of {totalPages}
            </span>
            <button
              className="page-btn"
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange(currentPage + 1)}
            >
              Next ▶
            </button>
          </div>
        </div>
      </div>
    );
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    onLogout();
  };

  // --- STAGE CHANGE HANDLER (Associates & Managers) ---
  const handleStageChange = async (prospectId, newStageId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.patch(
        `${API_BASE_URL}/api/prospects/${prospectId}/stage`,
        { stageId: newStageId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.convertedToCustomer) {
        showToast('🎉 Prospect marked as "Won" and converted to Customer!');
      } else {
        showToast('Stage updated successfully.');
      }

      await fetchProspectsAndStages();
      await fetchCustomers();
    } catch (err) {
      console.error('Failed to update stage:', err);
      alert(err.response?.data?.message || 'Failed to update stage.');
    }
  };

  // --- PROSPECT CRUD HANDLERS (Manager) ---
  const handleOpenCreateProspectModal = () => {
    setEditingProspect(null);
    setProspectFormData({
      name: '',
      email: '',
      phoneNumber: '',
      location: '',
      stageId: stages.length > 0 ? stages[0]._id : '',
      managedBy: users.length > 0 ? users[0]._id : user?.id || '',
    });
    setProspectFormError('');
    setShowProspectModal(true);
  };

  const handleOpenEditProspectModal = (p) => {
    setEditingProspect(p);
    setProspectFormData({
      name: p.name || '',
      email: p.email || '',
      phoneNumber: p.phoneNumber || '',
      location: p.location || '',
      stageId: p.stageId?._id || (stages.length > 0 ? stages[0]._id : ''),
      managedBy: p.managedBy?._id || (users.length > 0 ? users[0]._id : ''),
    });
    setProspectFormError('');
    setShowProspectModal(true);
  };

  const handleProspectFormChange = (e) => {
    const { name, value } = e.target;
    setProspectFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProspectFormSubmit = async (e) => {
    e.preventDefault();
    setProspectFormError('');
    setProspectSubmitting(true);

    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };

    try {
      let res;
      if (editingProspect) {
        res = await axios.put(`${API_BASE_URL}/api/prospects/${editingProspect._id}`, prospectFormData, { headers });
      } else {
        res = await axios.post(`${API_BASE_URL}/api/prospects`, prospectFormData, { headers });
      }

      if (res.data.convertedToCustomer) {
        showToast('🎉 Lead saved directly as a Won Customer!');
      } else {
        showToast('Prospect saved successfully.');
      }

      setShowProspectModal(false);
      await fetchProspectsAndStages();
      await fetchCustomers();
    } catch (err) {
      console.error('Prospect submit error:', err);
      setProspectFormError(err.response?.data?.message || 'Failed to save prospect.');
    } finally {
      setProspectSubmitting(false);
    }
  };

  const handleDeleteProspect = async (p) => {
    if (!window.confirm(`Are you sure you want to delete prospect "${p.name}"?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE_URL}/api/prospects/${p._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showToast('Prospect deleted.');
      await fetchProspectsAndStages();
    } catch (err) {
      console.error('Failed to delete prospect:', err);
      alert(err.response?.data?.message || 'Failed to delete prospect.');
    }
  };

  // --- USER CRUD HANDLERS (Manager) ---
  const handleOpenCreateUserModal = () => {
    setEditingUser(null);
    setUserFormData({
      fullName: '',
      email: '',
      password: '',
      phoneNumber: '',
      roleId: roles.length > 0 ? roles[0]._id : '',
    });
    setUserFormError('');
    setShowUserModal(true);
  };

  const handleOpenEditUserModal = (targetUser) => {
    setEditingUser(targetUser);
    setUserFormData({
      fullName: targetUser.fullName || '',
      email: targetUser.email || '',
      password: '',
      phoneNumber: targetUser.phoneNumber || '',
      roleId: targetUser.roleId?._id || (roles.length > 0 ? roles[0]._id : ''),
    });
    setUserFormError('');
    setShowUserModal(true);
  };

  const handleUserFormChange = (e) => {
    const { name, value } = e.target;
    setUserFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUserFormSubmit = async (e) => {
    e.preventDefault();
    setUserFormError('');
    setUserSubmitting(true);

    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };

    try {
      if (editingUser) {
        await axios.put(`${API_BASE_URL}/api/users/${editingUser._id}`, userFormData, { headers });
        showToast('User updated successfully.');
      } else {
        await axios.post(`${API_BASE_URL}/api/users`, userFormData, { headers });
        showToast('User created successfully.');
      }
      setShowUserModal(false);
      await fetchUsersAndRoles();
    } catch (err) {
      console.error('User submit error:', err);
      setUserFormError(err.response?.data?.message || 'Action failed. Please try again.');
    } finally {
      setUserSubmitting(false);
    }
  };

  const handleDeleteUser = async (targetUser) => {
    if (targetUser._id === user?.id) {
      alert('You cannot delete your own account.');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete user "${targetUser.fullName}"?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE_URL}/api/users/${targetUser._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showToast('User deleted.');
      await fetchUsersAndRoles();
    } catch (err) {
      console.error('Failed to delete user:', err);
      alert(err.response?.data?.message || 'Failed to delete user.');
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-content">
          <p className="greeting">Welcome back,</p>
          <h1>{user?.fullName}</h1>
          <span className={`role-badge ${user?.role?.toLowerCase().replace(' ', '-')}`}>
            {user?.role}
          </span>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          Sign out
        </button>
      </div>

      {toastMessage && <div className="toast-notification">{toastMessage}</div>}

      <div className="tab-navigation">
        <button
          className={`tab-btn ${activeTab === 'prospects' ? 'active' : ''}`}
          onClick={() => setActiveTab('prospects')}
        >
          📋 Prospects ({prospectsTotalItems})
        </button>
        <button
          className={`tab-btn ${activeTab === 'customers' ? 'active' : ''}`}
          onClick={() => setActiveTab('customers')}
        >
          🎉 Customers ({customersTotalItems})
        </button>
        {isManager && (
          <button
            className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            👥 User Management ({users.length})
          </button>
        )}
      </div>

      {/* PROSPECTS TAB */}
      {activeTab === 'prospects' && (
        <div className="dashboard-card">
          <div className="card-header">
            <div>
              <h2>{isManager ? 'All Team Prospects' : 'My Managed Prospects'}</h2>
              <p className="card-subtitle">
                {isManager
                  ? 'Showing active prospects across the sales team'
                  : `Showing active prospects assigned to ${user?.fullName}`}
              </p>
            </div>
            {isManager && (
              <button className="create-user-btn" onClick={handleOpenCreateProspectModal}>
                + Add New Prospect
              </button>
            )}
          </div>

          {loadingProspects && <div className="state-message">Loading prospects...</div>}

          {error && activeTab === 'prospects' && (
            <div className="state-message error">
              <p>{error}</p>
              <button className="retry-btn" onClick={() => fetchProspectsAndStages()}>
                Retry
              </button>
            </div>
          )}

          {!loadingProspects && !error && prospects.length === 0 && (
            <div className="state-message">No active prospects found.</div>
          )}

          {!loadingProspects && !error && prospects.length > 0 && (
            <>
              <div className="table-responsive">
                <table className="prospects-table">
                  <thead>
                    <tr>
                      <th className="sortable-th" onClick={() => handleProspectSort('name')}>
                        <div className="th-content">
                          Name {renderSortArrow('name', prospectsSortBy, prospectsOrder)}
                        </div>
                      </th>
                      <th className="sortable-th" onClick={() => handleProspectSort('email')}>
                        <div className="th-content">
                          Email {renderSortArrow('email', prospectsSortBy, prospectsOrder)}
                        </div>
                      </th>
                      <th className="sortable-th" onClick={() => handleProspectSort('phoneNumber')}>
                        <div className="th-content">
                          Phone Number {renderSortArrow('phoneNumber', prospectsSortBy, prospectsOrder)}
                        </div>
                      </th>
                      <th className="sortable-th" onClick={() => handleProspectSort('location')}>
                        <div className="th-content">
                          Location {renderSortArrow('location', prospectsSortBy, prospectsOrder)}
                        </div>
                      </th>
                      <th>Stage (Update)</th>
                      <th>Managed By</th>
                      {isManager && <th>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {prospects.map((prospect) => (
                      <tr key={prospect._id}>
                        <td className="font-semibold">{prospect.name}</td>
                        <td>{prospect.email}</td>
                        <td>{prospect.phoneNumber}</td>
                        <td>{prospect.location}</td>
                        <td>
                          <select
                            className="stage-select-dropdown"
                            value={prospect.stageId?._id || ''}
                            onChange={(e) => handleStageChange(prospect._id, e.target.value)}
                          >
                            {stages.map((s) => (
                              <option key={s._id} value={s._id}>
                                {s.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <span className="managed-by-tag">
                            {prospect.managedBy?.fullName || 'N/A'}
                          </span>
                        </td>
                        {isManager && (
                          <td>
                            <div className="action-buttons">
                              <button
                                className="edit-btn"
                                onClick={() => handleOpenEditProspectModal(prospect)}
                              >
                                Edit
                              </button>
                              <button
                                className="delete-btn"
                                onClick={() => handleDeleteProspect(prospect)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {renderPagination(
                prospectsPage,
                prospectsTotalPages,
                prospectsTotalItems,
                prospectsLimit,
                setProspectsPage,
                setProspectsLimit
              )}
            </>
          )}
        </div>
      )}

      {/* CUSTOMERS TAB */}
      {activeTab === 'customers' && (
        <div className="dashboard-card">
          <div className="card-header">
            <div>
              <h2>{isManager ? 'All Converted Customers' : 'My Converted Customers'}</h2>
              <p className="card-subtitle">
                {isManager
                  ? 'Showing all deals marked as Won across the team'
                  : `Showing deals marked as Won by ${user?.fullName}`}
              </p>
            </div>
            <span className="count-badge customer-count-badge">
              🏆 {customersTotalItems} Won {customersTotalItems === 1 ? 'Customer' : 'Customers'}
            </span>
          </div>

          {loadingCustomers && <div className="state-message">Loading customers...</div>}

          {!loadingCustomers && customers.length === 0 && (
            <div className="state-message">
              No won customers yet. Move a prospect to <strong>"Won"</strong> stage to convert them!
            </div>
          )}

          {!loadingCustomers && customers.length > 0 && (
            <>
              <div className="table-responsive">
                <table className="prospects-table">
                  <thead>
                    <tr>
                      <th className="sortable-th" onClick={() => handleCustomerSort('name')}>
                        <div className="th-content">
                          Customer Name {renderSortArrow('name', customersSortBy, customersOrder)}
                        </div>
                      </th>
                      <th className="sortable-th" onClick={() => handleCustomerSort('email')}>
                        <div className="th-content">
                          Email {renderSortArrow('email', customersSortBy, customersOrder)}
                        </div>
                      </th>
                      <th className="sortable-th" onClick={() => handleCustomerSort('phoneNumber')}>
                        <div className="th-content">
                          Phone Number {renderSortArrow('phoneNumber', customersSortBy, customersOrder)}
                        </div>
                      </th>
                      <th className="sortable-th" onClick={() => handleCustomerSort('location')}>
                        <div className="th-content">
                          Location {renderSortArrow('location', customersSortBy, customersOrder)}
                        </div>
                      </th>
                      <th>Status</th>
                      <th>Managed By</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((c) => (
                      <tr key={c._id}>
                        <td className="font-semibold">{c.name}</td>
                        <td>{c.email}</td>
                        <td>{c.phoneNumber}</td>
                        <td>{c.location}</td>
                        <td>
                          <span className="stage-badge won-stage-badge">
                            🏆 {c.stageId?.name || 'Won'}
                          </span>
                        </td>
                        <td>
                          <span className="managed-by-tag">
                            {c.managedBy?.fullName || 'N/A'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {renderPagination(
                customersPage,
                customersTotalPages,
                customersTotalItems,
                customersLimit,
                setCustomersPage,
                setCustomersLimit
              )}
            </>
          )}
        </div>
      )}

      {/* USER MANAGEMENT TAB (SALE MANAGER ONLY) */}
      {isManager && activeTab === 'users' && (
        <div className="dashboard-card">
          <div className="card-header">
            <div>
              <h2>User Management</h2>
              <p className="card-subtitle">
                Create, update, or remove users and manage their system roles
              </p>
            </div>
            <button className="create-user-btn" onClick={handleOpenCreateUserModal}>
              + Add New User
            </button>
          </div>

          {loadingUsers && <div className="state-message">Loading users...</div>}

          {!loadingUsers && users.length === 0 && (
            <div className="state-message">No users found.</div>
          )}

          {!loadingUsers && users.length > 0 && (
            <div className="table-responsive">
              <table className="prospects-table">
                <thead>
                  <tr>
                    <th>Full Name</th>
                    <th>Email</th>
                    <th>Phone Number</th>
                    <th>Role</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td className="font-semibold">
                        {u.fullName} {u._id === user?.id && <span className="self-tag">(You)</span>}
                      </td>
                      <td>{u.email}</td>
                      <td>{u.phoneNumber}</td>
                      <td>
                        <span
                          className={`role-badge ${u.roleId?.role?.toLowerCase().replace(' ', '-')}`}
                        >
                          {u.roleId?.role || 'N/A'}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="edit-btn"
                            onClick={() => handleOpenEditUserModal(u)}
                          >
                            Edit
                          </button>
                          {u._id !== user?.id && (
                            <button
                              className="delete-btn"
                              onClick={() => handleDeleteUser(u)}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* PROSPECT FORM MODAL */}
      {showProspectModal && (
        <div className="modal-overlay" onClick={() => setShowProspectModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingProspect ? 'Edit Prospect' : 'Create New Prospect'}</h3>
              <button className="close-btn" onClick={() => setShowProspectModal(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleProspectFormSubmit}>
              <div className="field-group">
                <label>Prospect Name</label>
                <input
                  type="text"
                  name="name"
                  value={prospectFormData.name}
                  onChange={handleProspectFormChange}
                  placeholder="e.g. Acme Corp Lead"
                  required
                />
              </div>

              <div className="field-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={prospectFormData.email}
                  onChange={handleProspectFormChange}
                  placeholder="prospect@company.com"
                  required
                />
              </div>

              <div className="field-group">
                <label>Phone Number</label>
                <input
                  type="text"
                  name="phoneNumber"
                  value={prospectFormData.phoneNumber}
                  onChange={handleProspectFormChange}
                  placeholder="9876543210"
                  required
                />
              </div>

              <div className="field-group">
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  value={prospectFormData.location}
                  onChange={handleProspectFormChange}
                  placeholder="e.g. Bangalore"
                  required
                />
              </div>

              <div className="field-group">
                <label>Stage</label>
                <select
                  name="stageId"
                  value={prospectFormData.stageId}
                  onChange={handleProspectFormChange}
                  required
                  className="role-select"
                >
                  {stages.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label>Managed By (Assignee)</label>
                <select
                  name="managedBy"
                  value={prospectFormData.managedBy}
                  onChange={handleProspectFormChange}
                  required
                  className="role-select"
                >
                  {users.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.fullName} ({u.roleId?.role || 'User'})
                    </option>
                  ))}
                </select>
              </div>

              {prospectFormError && <p className="error-text">{prospectFormError}</p>}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowProspectModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" disabled={prospectSubmitting}>
                  {prospectSubmitting
                    ? 'Saving...'
                    : editingProspect
                    ? 'Update Prospect'
                    : 'Create Prospect'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* USER FORM MODAL */}
      {showUserModal && (
        <div className="modal-overlay" onClick={() => setShowUserModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingUser ? 'Edit User' : 'Create New User'}</h3>
              <button className="close-btn" onClick={() => setShowUserModal(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleUserFormSubmit}>
              <div className="field-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={userFormData.fullName}
                  onChange={handleUserFormChange}
                  placeholder="e.g. Rahul Verma"
                  required
                />
              </div>

              <div className="field-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={userFormData.email}
                  onChange={handleUserFormChange}
                  placeholder="user@example.com"
                  required
                />
              </div>

              <div className="field-group">
                <label>Password {editingUser && '(Leave empty to keep existing)'}</label>
                <input
                  type="password"
                  name="password"
                  value={userFormData.password}
                  onChange={handleUserFormChange}
                  placeholder={editingUser ? '••••••••' : 'Enter password'}
                  required={!editingUser}
                />
              </div>

              <div className="field-group">
                <label>Phone Number</label>
                <input
                  type="text"
                  name="phoneNumber"
                  value={userFormData.phoneNumber}
                  onChange={handleUserFormChange}
                  placeholder="9876543210"
                  required
                />
              </div>

              <div className="field-group">
                <label>Role</label>
                <select
                  name="roleId"
                  value={userFormData.roleId}
                  onChange={handleUserFormChange}
                  required
                  className="role-select"
                >
                  {roles.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.role}
                    </option>
                  ))}
                </select>
              </div>

              {userFormError && <p className="error-text">{userFormError}</p>}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowUserModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" disabled={userSubmitting}>
                  {userSubmitting ? 'Saving...' : editingUser ? 'Update User' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserDashboard;
