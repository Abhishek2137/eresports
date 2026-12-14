import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { API_BASE, fetchJSON } from '@/lib/api';
import { 
  Download, 
  Search, 
  Filter, 
  CreditCard, 
  CheckCircle, 
  XCircle, 
  Clock,
  FileText,
  Calendar,
  RefreshCw
} from 'lucide-react';

interface Registration {
  id: number;
  team_name: string;
  tournament_name: string;
  captain_name: string;
  contact_number: string;
  email: string;
  amount: number;
  payment_status: string;
  payment_id?: string;
  order_id?: string;
  created_at: string;
}

const AdminPaymentTracking = () => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Paid' | 'Pending' | 'Failed'>('All');
  const [registrations, setRegistrations] = useState<Registration[]>([]);

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const data = await fetchJSON(`${API_BASE}/registrations`);
      
      const enriched = await Promise.all(
        data.map(async (reg: any) => {
          try {
            const tournament = await fetchJSON(`${API_BASE}/tournaments/${reg.tournament_id}`);
            return { ...reg, tournament_name: tournament.name };
          } catch {
            return { ...reg, tournament_name: 'Unknown' };
          }
        })
      );
      setRegistrations(enriched);
    } catch {
      toast({ title: 'Error', description: 'Failed to fetch registrations', variant: 'destructive' });
    }
  };

  const filteredRegistrations = registrations.filter(reg => {
    const matchesSearch = reg.team_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         reg.tournament_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         reg.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || reg.payment_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: registrations.length,
    paid: registrations.filter(r => r.payment_status === 'Paid').length,
    pending: registrations.filter(r => r.payment_status === 'Pending').length,
    failed: registrations.filter(r => r.payment_status === 'Failed').length,
    totalRevenue: registrations
      .filter(r => r.payment_status === 'Paid')
      .reduce((sum, r) => sum + Number(r.amount), 0)
  };

  const handleExportCSV = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/payments/export?format=csv`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `payments-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast({ title: 'Success', description: 'Data exported successfully' });
    } catch {
      toast({ title: 'Error', description: 'Failed to export', variant: 'destructive' });
    }
  };

  const oldHandleExportCSV = () => {
    const csvData = [
      ['Team Name', 'Event', 'Contact', 'Email', 'Registration Date', 'Amount', 'Status', 'Payment ID', 'Payment Date'],
      ...filteredRegistrations.map(reg => [
        reg.team_name,
        reg.tournament_name,
        reg.contact_number,
        reg.email,
        reg.created_at,
        reg.amount,
        reg.payment_status,
        reg.payment_id || '',
        reg.created_at || ''
      ])
    ];
    
    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `registrations_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: 'Success',
      description: 'Registration data exported successfully'
    });
  };

  const getStatusIcon = (status: Registration['payment_status']) => {
    switch (status) {
      case 'Paid':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'Pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'Failed':
        return <XCircle className="h-4 w-4 text-red-600" />;
    }
  };

  const getStatusBadge = (status: Registration['payment_status']) => {
    const variants = {
      Paid: 'bg-green-100 text-green-800',
      Pending: 'bg-yellow-100 text-yellow-800',
      Failed: 'bg-red-100 text-red-800'
    };
    
    return (
      <Badge className={variants[status]}>
        {getStatusIcon(status)}
        <span className="ml-1">{status}</span>
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Payment Tracking</h1>
          <p className="text-muted-foreground">Monitor registrations and payment status</p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchRegistrations}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={handleExportCSV}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Registrations</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Paid</p>
                <p className="text-2xl font-bold text-green-600">{stats.paid}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Failed</p>
                <p className="text-2xl font-bold text-red-600">{stats.failed}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold">₹{stats.totalRevenue.toLocaleString()}</p>
              </div>
              <CreditCard className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Registrations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by team name, event, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-3 py-2 border border-input rounded-md bg-background"
              >
                <option value="All">All Status</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>
            </div>
          </div>

          {/* Registrations Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Team</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Event</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Contact</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Registration</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Amount</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Payment ID</th>
                </tr>
              </thead>
              <tbody>
                {filteredRegistrations.map((registration) => (
                  <tr key={registration.id} className="border-b hover:bg-muted/50">
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium">{registration.team_name}</p>
                        <p className="text-sm text-muted-foreground">{registration.email}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium">{registration.tournament_name}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm">{registration.contact_number}</p>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        {new Date(registration.created_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold">₹{registration.amount}</p>
                    </td>
                    <td className="py-3 px-4">
                      {getStatusBadge(registration.payment_status as any)}
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm text-muted-foreground">
                        {registration.payment_id || '-'}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {filteredRegistrations.length === 0 && (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No registrations found</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminPaymentTracking;