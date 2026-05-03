import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { bookingAPI, paymentAPI } from '../services/api'
import toast from 'react-hot-toast'
import './PaymentPage.css'

const PAYMENT_METHODS = [
  { id: 'razorpay', label: 'Pay via Razorpay', icon: '💳', desc: 'Cards, UPI, NetBanking, Wallets' },
  { id: 'mock', label: 'Test Mode (Mock)', icon: '🧪', desc: 'Simulate payment instantly' },
]

export default function PaymentPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const [bookingData, setBookingData] = useState(location.state?.bookingData || null)
  const [loading, setLoading] = useState(!bookingData)
  const [method, setMethod] = useState('razorpay')
  const [processing, setProcessing] = useState(false)
  const [step, setStep] = useState('form')

  useEffect(() => {
    if (!bookingData) {
      bookingAPI.getOne(id)
        .then(r => setBookingData(r.data.data))
        .catch(() => navigate('/my-bookings'))
        .finally(() => setLoading(false))
    }
  }, [id])

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    document.body.appendChild(script)
    return () => document.body.removeChild(script)
  }, [])

  const handleRazorpayPayment = async (orderData) => {
    return new Promise((resolve, reject) => {
      const options = {
        key: orderData.key,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'GoTrip',
        description: orderData.description,
        order_id: orderData.order_id,
        prefill: orderData.prefill,
        theme: { color: '#3b82f6' },
        handler: async (response) => {
          resolve(response)
        },
        modal: {
          ondismiss: () => reject(new Error('Payment cancelled by user')),
        },
      }
      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', (response) => reject(response.error))
      rzp.open()
    })
  }

  const handlePay = async () => {
    setProcessing(true)
    setStep('processing')

    try {
      // Step 1: Initiate — create Razorpay order
      const initRes = await paymentAPI.initiate({ booking_id: id })
      const orderData = initRes.data.data

      let verifyPayload = { booking_id: id }

      if (method === 'razorpay') {
        // Step 2: Open Razorpay checkout
        if (!window.Razorpay) {
          throw new Error('Razorpay SDK failed to load. Please refresh and try again.')
        }

        const paymentResponse = await handleRazorpayPayment(orderData)
        verifyPayload = {
          ...verifyPayload,
          razorpay_order_id: paymentResponse.razorpay_order_id,
          razorpay_payment_id: paymentResponse.razorpay_payment_id,
          razorpay_signature: paymentResponse.razorpay_signature,
          use_mock: false,
        }
      } else {
        // Mock mode
        await new Promise(r => setTimeout(r, 1200))
        verifyPayload = { ...verifyPayload, use_mock: true }
      }

      // Step 3: Verify payment
      const verifyRes = await paymentAPI.verify(verifyPayload)

      if (verifyRes.data.success) {
        setStep('done')
        setTimeout(() => {
          navigate(`/payment/success/${id}`, { state: { paymentData: verifyRes.data.data } })
        }, 800)
      } else {
        setStep('form')
        toast.error('Payment failed. Please try again.')
      }
    } catch (err) {
      setStep('form')
      const msg = err.message === 'Payment cancelled by user'
        ? 'Payment cancelled.'
        : err.response?.data?.message || err.message || 'Payment failed. Please try again.'
      toast.error(msg)
    } finally {
      setProcessing(false)
    }
  }

  if (loading) return <div className="page-loader"><div className="spinner" /></div>

  const amount = bookingData?.total_amount || bookingData?.amount || 0

  return (
    <div className="payment-page">
      <div className="container">
        {step === 'processing' && (
          <div className="processing-overlay">
            <div className="processing-card">
              <div className="processing-ring" />
              <h2>Processing Payment</h2>
              <p>Please don't close this window…</p>
            </div>
          </div>
        )}

        {step === 'done' && (
          <div className="processing-overlay">
            <div className="processing-card success">
              <div className="success-icon">✓</div>
              <h2>Payment Successful!</h2>
              <p>Redirecting…</p>
            </div>
          </div>
        )}

        <div className="payment-header">
          <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>
          <h1 className="payment-title">Secure Checkout</h1>
        </div>

        <div className="payment-layout">
          <div className="payment-form-area">
            <section className="pay-card">
              <h2>Choose Payment Method</h2>
              <div className="methods-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                {PAYMENT_METHODS.map(m => (
                  <button
                    key={m.id}
                    className={`method-btn ${method === m.id ? 'active' : ''}`}
                    onClick={() => setMethod(m.id)}
                  >
                    <span className="method-icon">{m.icon}</span>
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontWeight: 600, fontSize: '.9rem' }}>{m.label}</div>
                      <div style={{ fontSize: '.75rem', opacity: .7, marginTop: '.15rem' }}>{m.desc}</div>
                    </div>
                    {method === m.id && <span className="method-check">✓</span>}
                  </button>
                ))}
              </div>
            </section>

            {method === 'razorpay' && (
              <section className="pay-card">
                <h2>🔐 Razorpay Secure Payment</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '.9rem', marginBottom: '1rem' }}>
                  You'll be redirected to Razorpay's secure checkout to complete payment using any method — UPI, Cards, NetBanking, or Wallets.
                </p>
                <div className="razorpay-logos">
                  {['UPI', 'Visa', 'Mastercard', 'RuPay', 'NetBanking', 'Paytm'].map(b => (
                    <span key={b} className="upi-app">{b}</span>
                  ))}
                </div>
              </section>
            )}

            {method === 'mock' && (
              <section className="pay-card">
                <div className="demo-note">
                  🧪 <strong>Test Mode</strong> — Click Pay to simulate a payment. No real money is charged.
                </div>
              </section>
            )}

            <div className="pay-trust">
              <span>🔐 256-bit SSL encrypted</span>
              <span>🛡️ PCI DSS compliant</span>
              <span>✅ RBI authorised</span>
            </div>

            <button className="btn-pay" onClick={handlePay} disabled={processing}>
              {processing ? 'Processing…' : `Pay ₹${Number(amount).toLocaleString('en-IN')} →`}
            </button>
          </div>

          <aside className="order-summary">
            <div className="summary-card">
              <h3>Order Summary</h3>
              <div className="order-ref">
                Booking Ref: <strong>{bookingData?.booking_ref}</strong>
              </div>
              {bookingData?.listing && (
                <div className="order-trip">
                  <div className="order-route">
                    <span>{bookingData.listing.source}</span>
                    <span className="arrow">→</span>
                    <span>{bookingData.listing.destination}</span>
                  </div>
                  <p className="order-operator">{bookingData.listing.airline_bus}</p>
                </div>
              )}
              <div className="order-rows">
                <div className="order-row"><span>Subtotal</span><span>₹{Number(amount).toLocaleString('en-IN')}</span></div>
                <div className="order-row"><span>Platform Fee</span><span>Free</span></div>
                <div className="order-row"><span>GST</span><span>Included</span></div>
              </div>
              <div className="order-divider" />
              <div className="order-total">
                <span>Total Payable</span>
                <strong>₹{Number(amount).toLocaleString('en-IN')}</strong>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
