import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../api';
import { useCart } from '../context/CartContext';

function Success() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('loading');
  const { clearCart } = useCart();

  useEffect(() => {
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
      setStatus('error');
      return;
    }

    // Read cart directly from localStorage instead of context,
    // since CartContext may not have finished loading it yet on this fresh page load
    const storedCart = JSON.parse(localStorage.getItem('cart') || '[]');

    const confirmOrder = async () => {
      try {
        const token = localStorage.getItem('token');
        await api.post(
          '/confirm-order',
          { sessionId, items: storedCart },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        clearCart();
        setStatus('success');
      } catch (error) {
        console.error(error);
        setStatus('error');
      }
    };

    confirmOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (status === 'loading') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-600">Confirming your order...</p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4 text-red-500">
          Something went wrong confirming your order
        </h1>
        <Link to="/" className="text-blue-600 hover:underline">
          Go back home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <h1 className="text-3xl font-bold mb-4 text-green-600">Payment Successful!</h1>
      <p className="text-gray-600 mb-6">Thank you for your order.</p>
      <Link to="/" className="text-blue-600 hover:underline">
        Continue Shopping
      </Link>
    </div>
  );
}

export default Success;