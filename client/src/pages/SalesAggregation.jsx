import { useEffect, useState } from 'react';
import api from '../api/axios';
import withAuth from '../hoc/withAuth';

function SalesAggregation() {
  const [aggregation, setAggregation] = useState([]);
  const [pipeline, setPipeline] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [newOrder, setNewOrder] = useState({
    customerName: '',
    category: '',
    amount: '',
    status: 'shipped'
  });
  const [submitting, setSubmitting] = useState(false);

  const loadSalesData = async () => {
    try {
      setLoading(true);
      setError('');
      const [aggRes, ordersRes] = await Promise.all([
        api.get('/orders/sales-by-category'),
        api.get('/orders')
      ]);
      setAggregation(aggRes.data.results || []);
      setPipeline(aggRes.data.pipeline || []);
      setOrders(ordersRes.data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load orders and aggregation data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSalesData();
  }, []);

  const handleSeedOrders = async (reset = false) => {
    try {
      setStatusMsg('');
      setError('');
      const res = await api.post(`/orders/seed${reset ? '?reset=true' : ''}`);
      setStatusMsg(res.data.message);
      await loadSalesData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to seed sample orders.');
    }
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');

    if (!newOrder.customerName.trim() || !newOrder.category.trim()) {
      setError('Customer name and category are required.');
      return;
    }
    const amt = Number(newOrder.amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setError('Amount must be greater than 0.');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/orders', {
        customerName: newOrder.customerName.trim(),
        category: newOrder.category.trim(),
        amount: amt,
        status: newOrder.status
      });
      setNewOrder({ customerName: '', category: '', amount: '', status: 'shipped' });
      setStatusMsg('Order added! Aggregation recalculated.');
      await loadSalesData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <section className="banner banner-manager">
        <h1>MongoDB Aggregation — Total Sales per Category</h1>
        <p>
          Protected via <code>withAuth(SalesAggregation)</code>. Filters <code>shipped</code> orders
          with <code>$match</code>, sums <code>$amount</code> per <code>$category</code> with{' '}
          <code>$group</code>, and sorts descending with <code>$sort</code>.
        </p>
      </section>

      {statusMsg && <div className="alert alert-info">{statusMsg}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="card-header-row">
          <h2>Run &amp; Test Sample Orders</h2>
          <div className="btn-row">
            <button type="button" className="btn btn-green" onClick={() => handleSeedOrders(false)}>
              Seed Sample Data
            </button>
            <button type="button" className="btn btn-purple" onClick={() => handleSeedOrders(true)}>
              Reset Sample Data
            </button>
          </div>
        </div>

        <form className="inline-form" onSubmit={handleCreateOrder}>
          <input
            type="text"
            placeholder="Customer Name"
            value={newOrder.customerName}
            onChange={(e) => setNewOrder((p) => ({ ...p, customerName: e.target.value }))}
          />
          <input
            type="text"
            placeholder="Category (e.g. Electronics)"
            value={newOrder.category}
            onChange={(e) => setNewOrder((p) => ({ ...p, category: e.target.value }))}
          />
          <input
            type="number"
            placeholder="Amount"
            min="1"
            value={newOrder.amount}
            onChange={(e) => setNewOrder((p) => ({ ...p, amount: e.target.value }))}
          />
          <select
            value={newOrder.status}
            onChange={(e) => setNewOrder((p) => ({ ...p, status: e.target.value }))}
          >
            <option value="shipped">shipped</option>
            <option value="pending">pending</option>
            <option value="cancelled">cancelled</option>
          </select>
          <button type="submit" className="btn btn-blue" disabled={submitting}>
            {submitting ? 'Adding...' : 'Add Order'}
          </button>
        </form>
      </div>

      {loading ? (
        <div className="card center-state">
          <div className="spinner" />
          <p>Running aggregation pipeline...</p>
        </div>
      ) : (
        <div className="two-col">
          <div className="card">
            <h2>Aggregated Sales (Shipped Only)</h2>
            {aggregation.length === 0 ? (
              <div className="empty-state">
                <p>No shipped orders found yet. Click &ldquo;Seed Sample Data&rdquo; above to populate MongoDB.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Category (_id)</th>
                      <th>Shipped Orders</th>
                      <th>Total Sales</th>
                    </tr>
                  </thead>
                  <tbody>
                    {aggregation.map((row) => (
                      <tr key={row._id}>
                        <td>
                          <strong>{row._id}</strong>
                        </td>
                        <td>{row.orderCount}</td>
                        <td>
                          <strong>${row.total}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <h3 style={{ marginTop: '16px', marginBottom: '8px', fontSize: '0.95rem' }}>
              Executed Pipeline Stages
            </h3>
            <pre className="code-block">{JSON.stringify(pipeline, null, 2)}</pre>
          </div>

          <div className="card">
            <h2>All Order Documents ({orders.length})</h2>
            {orders.length === 0 ? (
              <div className="empty-state">
                <p>Orders collection is empty.</p>
              </div>
            ) : (
              <div className="table-wrap" style={{ maxHeight: '420px', overflowY: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order._id}>
                        <td>{order.customerName}</td>
                        <td>{order.category}</td>
                        <td>
                          <span className={`status-pill status-${order.status}`}>
                            {order.status}
                          </span>
                        </td>
                        <td>${order.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default withAuth(SalesAggregation);

