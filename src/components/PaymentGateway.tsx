import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { QrCode, CheckCircle, XCircle, Clock, CreditCard, Smartphone } from 'lucide-react';
import { API_BASE } from '@/lib/api';

interface PaymentGatewayProps {
  amount: number;
  orderId: string;
  teamName: string;
  onSuccess: (paymentId: string) => void;
  onCancel: () => void;
}

const PaymentGateway = ({ amount, orderId, teamName, onSuccess, onCancel }: PaymentGatewayProps) => {
  const { toast } = useToast();
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'processing' | 'success' | 'failed'>('pending');
  const [upiQrCode, setUpiQrCode] = useState('');
  const [upiId, setUpiId] = useState('');
  const [paymentId, setPaymentId] = useState('');
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes timer

  useEffect(() => {
    // Generate UPI payment link and QR code
    generateUpiPayment();
    
    // Start countdown timer
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handlePaymentTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const generateUpiPayment = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/payment/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          amount,
          teamName
        })
      });

      const data = await response.json();
      if (data.success) {
        setUpiQrCode(data.qrCode);
        setUpiId(data.upiId);
        setPaymentId(data.paymentId);
        // Start polling for payment status
        startPaymentStatusPolling(data.paymentId);
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to initialize payment',
        variant: 'destructive'
      });
    }
  };

  const startPaymentStatusPolling = (paymentId: string) => {
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`${API_BASE}/api/payment/status/${paymentId}`);
        const data = await response.json();
        
        if (data.status === 'success') {
          clearInterval(pollInterval);
          setPaymentStatus('success');
          setTimeout(() => onSuccess(paymentId), 2000);
        } else if (data.status === 'failed') {
          clearInterval(pollInterval);
          setPaymentStatus('failed');
        }
      } catch (error) {
        console.error('Polling error:', error);
      }
    }, 3000); // Poll every 3 seconds

    // Clear polling after 10 minutes
    setTimeout(() => clearInterval(pollInterval), 600000);
  };

  const handlePaymentTimeout = () => {
    setPaymentStatus('failed');
    toast({
      title: 'Payment Timeout',
      description: 'Payment session expired. Please try again.',
      variant: 'destructive'
    });
  };

  const handleManualVerification = async () => {
    setPaymentStatus('processing');
    try {
      const response = await fetch(`${API_BASE}/api/payment/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentId, orderId })
      });

      const data = await response.json();
      if (data.success) {
        setPaymentStatus('success');
        setTimeout(() => onSuccess(paymentId), 2000);
      } else {
        setPaymentStatus('failed');
        toast({
          title: 'Payment Not Found',
          description: 'Payment verification failed. Please try again.',
          variant: 'destructive'
        });
      }
    } catch (error) {
      setPaymentStatus('failed');
      toast({
        title: 'Error',
        description: 'Failed to verify payment',
        variant: 'destructive'
      });
    }
  };

  const openUpiApp = (app: string) => {
    const upiLink = `upi://pay?pa=${upiId}&pn=EESports&am=${amount}&cu=INR&tn=Registration%20${orderId}`;
    
    const appLinks: { [key: string]: string } = {
      phonepe: `phonepe://pay?${upiLink.split('?')[1]}`,
      gpay: `tez://upi/pay?${upiLink.split('?')[1]}`,
      paytm: `paytmmp://pay?${upiLink.split('?')[1]}`,
      default: upiLink
    };

    window.location.href = appLinks[app] || appLinks.default;
    setPaymentStatus('processing');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="border-b">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payment Gateway
            </div>
            <div className="flex items-center gap-2 text-sm font-normal">
              <Clock className="h-4 w-4" />
              <span className={timeLeft < 60 ? 'text-destructive' : 'text-muted-foreground'}>
                {formatTime(timeLeft)}
              </span>
            </div>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6 p-6">
          {/* Status Display */}
          {paymentStatus === 'success' && (
            <div className="text-center py-8">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-foreground mb-2">Payment Successful!</h3>
              <p className="text-muted-foreground">Your registration is confirmed. Redirecting...</p>
            </div>
          )}

          {paymentStatus === 'failed' && (
            <div className="text-center py-8">
              <XCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-foreground mb-2">Payment Failed</h3>
              <p className="text-muted-foreground mb-4">Please try again or contact support</p>
              <Button onClick={onCancel}>Go Back</Button>
            </div>
          )}

          {(paymentStatus === 'pending' || paymentStatus === 'processing') && (
            <>
              {/* Payment Details */}
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-muted-foreground">Team Name</span>
                  <span className="font-semibold">{teamName}</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-muted-foreground">Order ID</span>
                  <span className="font-mono text-sm">{orderId}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-primary/20">
                  <span className="text-lg font-semibold">Amount to Pay</span>
                  <span className="text-2xl font-bold text-primary">₹{amount}</span>
                </div>
              </div>

              {/* QR Code Section */}
              <div className="text-center space-y-4">
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                  <QrCode className="h-5 w-5" />
                  <span className="font-medium">Scan QR Code to Pay</span>
                </div>
                
                {upiQrCode ? (
                  <div className="bg-white p-6 rounded-lg inline-block border-2 border-primary/20">
                    <img 
                      src={upiQrCode} 
                      alt="UPI QR Code" 
                      className="w-64 h-64 mx-auto"
                    />
                  </div>
                ) : (
                  <div className="bg-muted w-64 h-64 mx-auto rounded-lg flex items-center justify-center">
                    <div className="animate-pulse">Generating QR Code...</div>
                  </div>
                )}

                <p className="text-sm text-muted-foreground">
                  Scan this QR code with any UPI app to complete payment
                </p>
              </div>

              {/* UPI Apps Quick Pay */}
              <div className="space-y-3">
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                  <Smartphone className="h-5 w-5" />
                  <span className="font-medium">Or Pay with UPI App</span>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    variant="outline" 
                    onClick={() => openUpiApp('phonepe')}
                    className="h-auto py-4 flex flex-col items-center gap-2"
                  >
                    <div className="text-purple-600 font-bold text-lg">PhonePe</div>
                    <span className="text-xs text-muted-foreground">Pay via PhonePe</span>
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    onClick={() => openUpiApp('gpay')}
                    className="h-auto py-4 flex flex-col items-center gap-2"
                  >
                    <div className="text-blue-600 font-bold text-lg">Google Pay</div>
                    <span className="text-xs text-muted-foreground">Pay via GPay</span>
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    onClick={() => openUpiApp('paytm')}
                    className="h-auto py-4 flex flex-col items-center gap-2"
                  >
                    <div className="text-cyan-600 font-bold text-lg">Paytm</div>
                    <span className="text-xs text-muted-foreground">Pay via Paytm</span>
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    onClick={() => openUpiApp('default')}
                    className="h-auto py-4 flex flex-col items-center gap-2"
                  >
                    <div className="font-bold text-lg">Other UPI</div>
                    <span className="text-xs text-muted-foreground">Any UPI App</span>
                  </Button>
                </div>
              </div>

              {/* UPI ID Display */}
              {upiId && (
                <div className="bg-muted p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-2">Manual UPI ID</p>
                  <div className="flex items-center justify-between bg-background p-3 rounded border">
                    <code className="text-sm font-mono">{upiId}</code>
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => {
                        navigator.clipboard.writeText(upiId);
                        toast({ title: 'Copied!', description: 'UPI ID copied to clipboard' });
                      }}
                    >
                      Copy
                    </Button>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t">
                <Button 
                  variant="outline" 
                  onClick={onCancel}
                  className="flex-1"
                  disabled={paymentStatus === 'processing'}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleManualVerification}
                  className="flex-1"
                  disabled={paymentStatus === 'processing'}
                >
                  {paymentStatus === 'processing' ? 'Verifying...' : 'I Have Paid'}
                </Button>
              </div>

              <p className="text-xs text-center text-muted-foreground">
                Payment will be automatically verified once completed. 
                Click "I Have Paid" if auto-verification doesn't work.
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentGateway;
