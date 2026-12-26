
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiHome,
  FiCreditCard,
  FiArrowUpRight,
  FiArrowDownLeft,
  FiRepeat,
  FiClock,
  FiShield,
  FiLogOut,
  FiPlus,
  FiMenu,
  FiX,
  FiUser,
  FiChevronRight,
  FiActivity,
  FiLock,
  FiRefreshCw,
  FiSend,
  FiCheckCircle,
  FiAlertCircle,
  FiCalendar,
  FiHash,
} from 'react-icons/fi';

import api from '../services/api';
import '../App.css';

export default function Dashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem('securebank_user') || '{}'
  );

  const [account, setAccount] = useState(
    JSON.parse(localStorage.getItem('securebank_account') || 'null')
  );

  const [transactions, setTransactions] = useState([]);
  const [accountLoading, setAccountLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [activeModal, setActiveModal] = useState('');
  const [amount, setAmount] = useState('');
  const [receiverAccount, setReceiverAccount] = useState('');

  const formatCurrency = (value) =>
    Number(value || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const formatDate = (value) => {
    if (!value) return 'Date unavailable';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return 'Date unavailable';
    }

    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getErrorMessage = (err, fallback) => {
    const data = err.response?.data;

    if (typeof data === 'string') return data;

    return (
      data?.message ||
      data?.detail ||
      err.response?.data?.error ||
      fallback
    );
  };

  const fetchMyAccount = useCallback(async () => {
    const response = await api.get('/accounts/my');
    const accounts = response.data;

    const primaryAccount =
      Array.isArray(accounts) && accounts.length > 0
        ? accounts[0]
        : null;

    setAccount(primaryAccount);

    if (primaryAccount) {
      localStorage.setItem(
        'securebank_account',
        JSON.stringify(primaryAccount)
      );
    } else {
      localStorage.removeItem('securebank_account');
    }

    return primaryAccount;
  }, []);

  const fetchTransactions = useCallback(async (accountNumber) => {
    if (!accountNumber) {
      setTransactions([]);
      return;
    }

    setHistoryLoading(true);

    try {
      const response = await api.get(
        `/transactions/history/${encodeURIComponent(accountNumber)}`
      );

      setTransactions(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(
        getErrorMessage(err, 'Unable to load transaction history.')
      );
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const refreshDashboard = useCallback(async () => {
    const currentAccount = await fetchMyAccount();

    if (currentAccount) {
      await fetchTransactions(currentAccount.accountNumber);
    } else {
      setTransactions([]);
    }
  }, [fetchMyAccount, fetchTransactions]);

  useEffect(() => {
    let mounted = true;

    const loadDashboard = async () => {
      try {
        const response = await api.get('/accounts/my');

        if (!mounted) return;

        const accounts = response.data;
        const primaryAccount =
          Array.isArray(accounts) && accounts.length > 0
            ? accounts[0]
            : null;

        setAccount(primaryAccount);

        if (primaryAccount) {
          localStorage.setItem(
            'securebank_account',
            JSON.stringify(primaryAccount)
          );

          setHistoryLoading(true);

          try {
            const historyResponse = await api.get(
              `/transactions/history/${encodeURIComponent(
                primaryAccount.accountNumber
              )}`
            );

            if (mounted) {
              setTransactions(
                Array.isArray(historyResponse.data)
                  ? historyResponse.data
                  : []
              );
            }
          } catch (historyError) {
            if (mounted) {
              setError(
                getErrorMessage(
                  historyError,
                  'Unable to load transaction history.'
                )
              );
            }
          } finally {
            if (mounted) setHistoryLoading(false);
          }
        } else {
          localStorage.removeItem('securebank_account');
          setTransactions([]);
        }
      } catch (err) {
        if (mounted) {
          setError(
            getErrorMessage(err, 'Unable to load your account details.')
          );
        }
      } finally {
        if (mounted) setAccountLoading(false);
      }
    };

    loadDashboard();

    return () => {
      mounted = false;
    };
  }, []);

  const createAccount = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await api.post('/accounts', {
        accountType: 'SAVINGS',
      });

      await refreshDashboard();

      setSuccess('Your savings account has been created successfully.');
    } catch (err) {
      setError(
        getErrorMessage(err, 'Unable to create account. Please try again.')
      );
    } finally {
      setLoading(false);
    }
  };

  const openTransactionModal = (type) => {
    setAmount('');
    setReceiverAccount('');
    setError('');
    setSuccess('');
    setActiveModal(type);
    setSidebarOpen(false);
  };

  const closeTransactionModal = () => {
    if (loading) return;

    setActiveModal('');
    setAmount('');
    setReceiverAccount('');
  };

  const handleTransaction = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!account) {
      setError('Please create an account before making transactions.');
      return;
    }

    const numericAmount = Number(amount);

    if (!amount || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid amount greater than zero.');
      return;
    }

    if (numericAmount > 999999999999) {
      setError('The entered amount is too large.');
      return;
    }

    if (
      activeModal === 'withdraw' &&
      numericAmount > Number(account.balance)
    ) {
      setError('Insufficient balance in your account.');
      return;
    }

    if (activeModal === 'transfer') {
      const receiver = receiverAccount.trim();

      if (!receiver) {
        setError('Please enter the receiver account number.');
        return;
      }

      if (receiver === account.accountNumber) {
        setError('You cannot transfer money to the same account.');
        return;
      }
    }

    setLoading(true);

    try {
      let response;

      if (activeModal === 'deposit') {
        response = await api.post('/transactions/deposit', {
          accountNumber: account.accountNumber,
          amount: numericAmount,
        });
      } else if (activeModal === 'withdraw') {
        response = await api.post('/transactions/withdraw', {
          accountNumber: account.accountNumber,
          amount: numericAmount,
        });
      } else if (activeModal === 'transfer') {
        response = await api.post('/transactions/transfer', {
          fromAccountNumber: account.accountNumber,
          toAccountNumber: receiverAccount.trim(),
          amount: numericAmount,
        });
      }

      const transactionType =
        activeModal === 'deposit'
          ? 'Deposit'
          : activeModal === 'withdraw'
            ? 'Withdrawal'
            : 'Transfer';

      setActiveModal('');
      setAmount('');
      setReceiverAccount('');

      await refreshDashboard();

      setSuccess(
        `${transactionType} of ₹${formatCurrency(numericAmount)} completed successfully. Transaction ID: ${response.data?.transactionId || 'Generated'}`
      );
    } catch (err) {
      setError(
        getErrorMessage(err, 'Transaction failed. Please try again.')
      );
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('securebank_token');
    localStorage.removeItem('securebank_user');
    localStorage.removeItem('securebank_account');
    navigate('/login');
  };

  const closeSidebar = () => setSidebarOpen(false);

  const getTransactionIcon = (type) => {
    if (type === 'DEPOSIT') return <FiArrowDownLeft />;
    if (type === 'WITHDRAWAL') return <FiArrowUpRight />;
    return <FiRepeat />;
  };

  const getTransactionLabel = (type) => {
    if (type === 'DEPOSIT') return 'Deposit';
    if (type === 'WITHDRAWAL') return 'Withdrawal';
    if (type === 'TRANSFER') return 'Transfer';
    return type || 'Transaction';
  };

  const getTransactionDirection = (transaction) => {
    if (transaction.type === 'DEPOSIT') return 'credit';
    if (transaction.type === 'WITHDRAWAL') return 'debit';

    if (
      transaction.type === 'TRANSFER' &&
      transaction.fromAccount === account?.accountNumber
    ) {
      return 'debit';
    }

    return 'credit';
  };

  const getTransactionDescription = (transaction) => {
    if (transaction.type === 'DEPOSIT') {
      return 'Money added to your account';
    }

    if (transaction.type === 'WITHDRAWAL') {
      return 'Money withdrawn from your account';
    }

    if (transaction.fromAccount === account?.accountNumber) {
      return `Transferred to ${transaction.toAccount}`;
    }

    return `Received from ${transaction.fromAccount}`;
  };

  return (
    <div className="sb-dashboard-layout">

      {sidebarOpen && (
        <div
          className="sb-sidebar-overlay"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside className={`sb-sidebar ${sidebarOpen ? 'sb-sidebar-open' : ''}`}>
        <div className="sb-sidebar-brand">
          <div className="sb-sidebar-logo">
            <FiShield />
          </div>

          <span>
            Secure<span className="sb-brand-highlight">Bank</span>
          </span>

          <button
            className="sb-sidebar-close"
            onClick={closeSidebar}
            aria-label="Close navigation"
          >
            <FiX />
          </button>
        </div>

        <div className="sb-sidebar-section-label">MAIN MENU</div>

        <nav className="sb-sidebar-nav">
          <button className="sb-nav-item sb-nav-active" onClick={closeSidebar}>
            <FiHome />
            <span>Dashboard</span>
          </button>

          <button
            className="sb-nav-item"
            onClick={() => {
              closeSidebar();
              document.getElementById('account-section')?.scrollIntoView({
                behavior: 'smooth',
              });
            }}
          >
            <FiCreditCard />
            <span>My Account</span>
          </button>

          <button
            className="sb-nav-item"
            onClick={() => {
              closeSidebar();
              document.getElementById('transactions-section')?.scrollIntoView({
                behavior: 'smooth',
              });
            }}
          >
            <FiActivity />
            <span>Transactions</span>
          </button>

          <button
            className="sb-nav-item"
            onClick={() => openTransactionModal('transfer')}
          >
            <FiRepeat />
            <span>Transfer Money</span>
          </button>
        </nav>

        <div className="sb-sidebar-section-label sb-sidebar-tools-label">
          PREFERENCES
        </div>

        <nav className="sb-sidebar-nav">
          <button
            className="sb-nav-item"
            onClick={() => {
              setSuccess(`Signed in as ${user.email || 'SecureBank customer'}.`);
              closeSidebar();
            }}
          >
            <FiUser />
            <span>My Profile</span>
          </button>

          <button
            className="sb-nav-item"
            onClick={() => {
              setSuccess('Your session is protected by JWT authentication.');
              closeSidebar();
            }}
          >
            <FiLock />
            <span>Security</span>
          </button>
        </nav>

        <div className="sb-sidebar-bottom">
          <div className="sb-sidebar-support">
            <div className="sb-support-icon">
              <FiShield />
            </div>

            <div>
              <strong>Secure Banking</strong>
              <span>Your digital banking space</span>
            </div>
          </div>

          <button className="sb-logout-btn" onClick={logout}>
            <FiLogOut />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="sb-dashboard-main">
        <header className="sb-topbar">
          <div className="sb-topbar-left">
            <button
              className="sb-mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <FiMenu />
            </button>

            <div>
              <span className="sb-breadcrumb">Pages /</span>
              <strong> Dashboard</strong>
            </div>
          </div>

          <div className="sb-topbar-right">
            <div className="sb-secure-indicator">
              <span />
              Secure Session
            </div>

            <div className="sb-topbar-avatar">
              {user.firstName?.charAt(0)?.toUpperCase() || 'C'}
            </div>

            <div className="sb-topbar-user">
              <strong>{user.firstName || 'Customer'}</strong>
              <span>Customer Account</span>
            </div>
          </div>
        </header>

        <div className="sb-dashboard-content">

          {/* Welcome */}
          <section className="sb-welcome-section">
            <div>
              <span className="sb-eyebrow">CUSTOMER OVERVIEW</span>
              <h1>Welcome back, {user.firstName || 'Customer'}!</h1>
              <p>
                Here's what's happening with your SecureBank account today.
              </p>
            </div>

            <div className="sb-welcome-date">
              <div className="sb-date-icon">
                <FiClock />
              </div>

              <div>
                <span>YOUR BANKING SPACE</span>
                <strong>Secure. Simple. Smart.</strong>
              </div>
            </div>
          </section>

          {/* Alerts */}
          {error && (
            <div className="sb-dashboard-alert sb-dashboard-alert-error">
              <FiAlertCircle />
              <span>{error}</span>
              <button onClick={() => setError('')} aria-label="Dismiss">
                <FiX />
              </button>
            </div>
          )}

          {success && (
            <div className="sb-dashboard-alert sb-dashboard-alert-success">
              <FiCheckCircle />
              <span>{success}</span>
              <button onClick={() => setSuccess('')} aria-label="Dismiss">
                <FiX />
              </button>
            </div>
          )}

          {/* Summary */}
          <section className="sb-summary-grid">
            <div className="sb-summary-card sb-balance-summary">
              <div className="sb-summary-top">
                <div className="sb-summary-icon">
                  <FiCreditCard />
                </div>
                <span>ACCOUNT BALANCE</span>
              </div>

              <h2>₹{formatCurrency(account?.balance)}</h2>

              <p>
                {account
                  ? 'Available account balance'
                  : accountLoading
                    ? 'Loading account details...'
                    : 'No account created yet'}
              </p>

              <div className="sb-summary-decoration">
                <FiCreditCard />
              </div>
            </div>

            <div className="sb-summary-card">
              <div className="sb-summary-top">
                <div className="sb-summary-icon sb-icon-purple">
                  <FiActivity />
                </div>
                <span>ACCOUNT TYPE</span>
              </div>

              <h2 className="sb-summary-value">
                {account?.accountType || (accountLoading ? 'Loading...' : 'Not created')}
              </h2>
              <p>Primary banking account</p>
            </div>

            <div className="sb-summary-card">
              <div className="sb-summary-top">
                <div className="sb-summary-icon sb-icon-green">
                  <FiShield />
                </div>
                <span>ACCOUNT STATUS</span>
              </div>

              <h2 className="sb-summary-value">
                {account?.status || (accountLoading ? 'Loading...' : 'Pending')}
              </h2>
              <p>{account ? 'Your account status' : 'Create an account to begin'}</p>
            </div>
          </section>

          {/* Account and profile */}
          <section className="sb-dashboard-grid" id="account-section">
            <div className="sb-panel sb-account-panel">
              <div className="sb-panel-heading">
                <div>
                  <span className="sb-panel-eyebrow">YOUR BANKING</span>
                  <h3>My Account</h3>
                </div>

                <div className="sb-panel-heading-icon">
                  <FiCreditCard />
                </div>
              </div>

              {accountLoading ? (
                <div className="sb-no-account">
                  <div className="sb-no-account-icon">
                    <FiRefreshCw className="sb-spin" />
                  </div>
                  <h4>Loading your account</h4>
                  <p>Please wait while we retrieve your banking details.</p>
                </div>
              ) : account ? (
                <>
                  <div className="sb-bank-card">
                    <div className="sb-bank-card-top">
                      <div>
                        <span>SECUREBANK</span>
                        <strong>Digital Banking</strong>
                      </div>
                      <FiCreditCard />
                    </div>

                    <div className="sb-card-chip">
                      <div />
                      <div />
                      <div />
                      <div />
                    </div>

                    <div className="sb-card-number">
                      {account.accountNumber}
                    </div>

                    <div className="sb-bank-card-bottom">
                      <div>
                        <span>ACCOUNT HOLDER</span>
                        <strong>
                          {`${user.firstName || ''} ${user.lastName || ''}`.trim() || 'CUSTOMER'}
                        </strong>
                      </div>

                      <div>
                        <span>ACCOUNT TYPE</span>
                        <strong>{account.accountType}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="sb-account-details">
                    <div>
                      <span>Account Number</span>
                      <strong>{account.accountNumber}</strong>
                    </div>

                    <div>
                      <span>Account Status</span>
                      <strong className="sb-status-active">
                        <i /> {account.status}
                      </strong>
                    </div>
                  </div>
                </>
              ) : (
                <div className="sb-no-account">
                  <div className="sb-no-account-icon">
                    <FiCreditCard />
                  </div>
                  <h4>Open your first account</h4>
                  <p>
                    Create a SecureBank savings account to start managing
                    your digital banking activities.
                  </p>

                  <button
                    className="sb-create-account-btn"
                    onClick={createAccount}
                    disabled={loading}
                  >
                    <FiPlus />
                    {loading ? 'Creating account...' : 'Create Savings Account'}
                  </button>
                </div>
              )}
            </div>

            <div className="sb-panel sb-profile-panel">
              <div className="sb-panel-heading">
                <div>
                  <span className="sb-panel-eyebrow">PERSONAL DETAILS</span>
                  <h3>Account Profile</h3>
                </div>

                <div className="sb-panel-heading-icon">
                  <FiUser />
                </div>
              </div>

              <div className="sb-profile-avatar">
                {user.firstName?.charAt(0)?.toUpperCase() || 'C'}
                {user.lastName?.charAt(0)?.toUpperCase() || ''}
              </div>

              <h4>
                {`${user.firstName || ''} ${user.lastName || ''}`.trim() || 'SecureBank Customer'}
              </h4>

              <p className="sb-profile-email">
                {user.email || 'Email not available'}
              </p>

              <div className="sb-profile-divider" />

              <div className="sb-profile-info">
                <span>Customer ID</span>
                <strong>{user.customerId || '—'}</strong>
              </div>

              <div className="sb-profile-info">
                <span>Account Role</span>
                <strong>Customer</strong>
              </div>

              <div className="sb-profile-security">
                <FiShield />
                <span>Your session is protected</span>
                <FiChevronRight />
              </div>
            </div>
          </section>

          {/* Quick actions */}
          <section className="sb-quick-section">
            <div className="sb-section-heading">
              <div>
                <span className="sb-panel-eyebrow">BANKING SERVICES</span>
                <h3>Quick Actions</h3>
              </div>
              <span className="sb-section-note">Manage your money</span>
            </div>

            <div className="sb-quick-grid">
              <button
                className="sb-quick-card sb-quick-card-button"
                onClick={() => openTransactionModal('deposit')}
                disabled={!account || accountLoading}
              >
                <div className="sb-quick-icon sb-quick-blue">
                  <FiArrowDownLeft />
                </div>
                <div>
                  <h4>Deposit Money</h4>
                  <p>Add funds to your account</p>
                </div>
                <span className="sb-quick-action-arrow">
                  <FiChevronRight />
                </span>
              </button>

              <button
                className="sb-quick-card sb-quick-card-button"
                onClick={() => openTransactionModal('withdraw')}
                disabled={!account || accountLoading}
              >
                <div className="sb-quick-icon sb-quick-orange">
                  <FiArrowUpRight />
                </div>
                <div>
                  <h4>Withdraw Money</h4>
                  <p>Withdraw from your account</p>
                </div>
                <span className="sb-quick-action-arrow">
                  <FiChevronRight />
                </span>
              </button>

              <button
                className="sb-quick-card sb-quick-card-button"
                onClick={() => openTransactionModal('transfer')}
                disabled={!account || accountLoading}
              >
                <div className="sb-quick-icon sb-quick-purple">
                  <FiRepeat />
                </div>
                <div>
                  <h4>Transfer Money</h4>
                  <p>Send money to another account</p>
                </div>
                <span className="sb-quick-action-arrow">
                  <FiChevronRight />
                </span>
              </button>
            </div>
          </section>

          {/* Recent transactions */}
          <section
            className="sb-panel sb-transactions-panel"
            id="transactions-section"
          >
            <div className="sb-panel-heading">
              <div>
                <span className="sb-panel-eyebrow">YOUR ACTIVITY</span>
                <h3>Recent Transactions</h3>
              </div>

              <button
                className="sb-refresh-btn"
                onClick={refreshDashboard}
                disabled={historyLoading || accountLoading}
                title="Refresh transactions"
              >
                <FiRefreshCw className={historyLoading ? 'sb-spin' : ''} />
                Refresh
              </button>
            </div>

            {historyLoading ? (
              <div className="sb-empty-transactions">
                <FiRefreshCw className="sb-empty-icon sb-spin" />
                <h4>Loading transactions</h4>
                <p>Retrieving your latest banking activity.</p>
              </div>
            ) : transactions.length > 0 ? (
              <div className="sb-transaction-list">
                {transactions.map((transaction) => {
                  const direction = getTransactionDirection(transaction);

                  return (
                    <div
                      className="sb-transaction-row"
                      key={transaction.transactionId}
                    >
                      <div className={`sb-transaction-icon ${direction}`}>
                        {getTransactionIcon(transaction.type)}
                      </div>

                      <div className="sb-transaction-info">
                        <strong>
                          {getTransactionLabel(transaction.type)}
                        </strong>
                        <span>
                          {getTransactionDescription(transaction)}
                        </span>
                        <small>
                          <FiCalendar />
                          {formatDate(transaction.createdAt)}
                        </small>
                      </div>

                      <div className="sb-transaction-amount">
                        <strong className={direction}>
                          {direction === 'credit' ? '+' : '-'}₹
                          {formatCurrency(transaction.amount)}
                        </strong>
                        <span className="sb-transaction-status">
                          {transaction.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="sb-empty-transactions">
                <div className="sb-empty-icon">
                  <FiActivity />
                </div>
                <h4>No transactions yet</h4>
                <p>
                  Your deposits, withdrawals and transfers will appear here.
                </p>
              </div>
            )}
          </section>

          <footer className="sb-dashboard-footer">
            <span>
              © 2026 SecureBank. Educational Banking Application.
            </span>
            <span>
              <FiShield /> Secure Demo Environment
            </span>
          </footer>
        </div>
      </main>

      {/* Transaction modal */}
      {activeModal && (
        <div
          className="sb-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeTransactionModal();
            }
          }}
        >
          <div className="sb-transaction-modal">
            <div className="sb-modal-header">
              <div>
                <span className="sb-panel-eyebrow">SECUREBANK SERVICES</span>
                <h3>
                  {activeModal === 'deposit'
                    ? 'Deposit Money'
                    : activeModal === 'withdraw'
                      ? 'Withdraw Money'
                      : 'Transfer Money'}
                </h3>
                <p>
                  {activeModal === 'deposit'
                    ? 'Add money to your account.'
                    : activeModal === 'withdraw'
                      ? 'Withdraw money from your account.'
                      : 'Send money to another SecureBank account.'}
                </p>
              </div>

              <button
                className="sb-modal-close"
                onClick={closeTransactionModal}
                disabled={loading}
                aria-label="Close modal"
              >
                <FiX />
              </button>
            </div>

            <div className="sb-modal-balance">
              <div className="sb-modal-balance-icon">
                <FiCreditCard />
              </div>
              <div>
                <span>AVAILABLE BALANCE</span>
                <strong>₹{formatCurrency(account?.balance)}</strong>
              </div>
            </div>

            <form onSubmit={handleTransaction} className="sb-transaction-form">
              <label htmlFor="transaction-amount">
                Amount (₹)
              </label>

              <div className="sb-modal-input-wrap">
                <span>₹</span>
                <input
                  id="transaction-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  max="999999999999"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  required
                  autoFocus
                />
              </div>

              {activeModal === 'transfer' && (
                <>
                  <label htmlFor="receiver-account">
                    Receiver Account Number
                  </label>

                  <div className="sb-modal-input-wrap">
                    <FiHash />
                    <input
                      id="receiver-account"
                      type="text"
                      placeholder="Enter receiver account number"
                      value={receiverAccount}
                      onChange={(event) =>
                        setReceiverAccount(event.target.value.toUpperCase())
                      }
                      required
                    />
                  </div>
                </>
              )}

              {error && (
                <div className="sb-modal-error">
                  <FiAlertCircle />
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="sb-modal-submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <FiRefreshCw className="sb-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    {activeModal === 'deposit' && <FiArrowDownLeft />}
                    {activeModal === 'withdraw' && <FiArrowUpRight />}
                    {activeModal === 'transfer' && <FiSend />}
                    {activeModal === 'deposit'
                      ? 'Confirm Deposit'
                      : activeModal === 'withdraw'
                        ? 'Confirm Withdrawal'
                        : 'Confirm Transfer'}
                  </>
                )}
              </button>

              <p className="sb-modal-note">
                <FiLock />
                This transaction is processed through your authenticated demo account.
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
