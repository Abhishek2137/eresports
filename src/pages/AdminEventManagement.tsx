import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { API_BASE, fetchJSON } from '@/lib/api';
import { Plus, Edit, Trash2, Calendar, Trophy, MapPin, Upload, Users, Clock, Eye, CheckCircle, XCircle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Tournament {
  id: string;
  name: string;
  date: string;
  time: string;
  location: string;
  prizePool: string;
  registrationFee: number;
  maxTeams: number;
  status: string;
  poster_url: string;
  description: string;
  rules: string;
  teamsRegistered?: number;
}

interface Registration {
  id: string;
  tournament_id: string;
  team_name: string;
  captain_name: string;
  player1: string;
  player2: string;
  player3: string;
  player4: string;
  player5: string;
  contact_number: string;
  email: string;
  amount: number;
  payment_status: string;
}

const backendOrigin = API_BASE.replace(/\/$/, '');

const normalizePoster = (url: string | null | undefined) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const cleaned = url.replace(/^\/+/, '');
  return `${backendOrigin}/${cleaned}`;
};

const AdminEventManagement = () => {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Tournament | null>(null);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [isRegDialogOpen, setIsRegDialogOpen] = useState(false);
  const [editingReg, setEditingReg] = useState<Registration | null>(null);

  const [formData, setFormData] = useState<Tournament>({
    id: '',
    name: '',
    date: '',
    time: '',
    location: '',
    prizePool: '',
    registrationFee: 249,
    maxTeams: 64,
    status: 'Registration Open',
    poster_url: '',
    description: '',
    rules: '',
    teamsRegistered: 0
  });

  const [regFormData, setRegFormData] = useState<Registration>({
    id: '',
    tournament_id: '',
    team_name: '',
    captain_name: '',
    player1: '',
    player2: '',
    player3: '',
    player4: '',
    player5: '',
    contact_number: '',
    email: '',
    amount: 0,
    payment_status: 'Pending'
  });

  useEffect(() => {
    fetchTournaments();
    fetchRegistrations();
  }, []);

  const fetchTournaments = async () => {
    try {
      const data = await fetchJSON(`${API_BASE}/tournaments`);
      const normalized = data.map((t: any) => ({ ...t, poster_url: normalizePoster(t.poster_url) }));
      setTournaments(normalized);
    } catch {
      toast({ title: 'Error', description: 'Failed to fetch tournaments', variant: 'destructive' });
    }
  };

  const fetchRegistrations = async () => {
    try {
      const data = await fetchJSON(`${API_BASE}/registrations`);
      setRegistrations(data);
    } catch {
      toast({ title: 'Error', description: 'Failed to fetch registrations', variant: 'destructive' });
    }
  };

  const handleInputChange = (field: keyof Tournament, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleRegInputChange = (field: keyof Registration, value: string | number) => {
    setRegFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.date || !formData.time || !formData.location || !formData.prizePool) {
      toast({ title: 'Error', description: 'Please fill in all required fields', variant: 'destructive' });
      return;
    }
    const formattedDate = new Date(formData.date).toISOString().split('T')[0];
    const payload = { ...formData, date: formattedDate };
    try {
      if (editingEvent) {
        await fetch(`${API_BASE}/tournaments/${editingEvent.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        toast({ title: 'Success', description: 'Tournament updated successfully' });
      } else {
        await fetch(`${API_BASE}/tournaments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        toast({ title: 'Success', description: 'Tournament created successfully' });
      }
      fetchTournaments();
      setEditingEvent(null);
      setIsDialogOpen(false);
      setFormData({
        id: '',
        name: '',
        date: '',
        time: '',
        location: '',
        prizePool: '',
        registrationFee: 249,
        maxTeams: 64,
        status: 'Registration Open',
        poster_url: '',
        description: '',
        rules: '',
        teamsRegistered: 0
      });
    } catch {
      toast({ title: 'Error', description: 'Failed to save tournament', variant: 'destructive' });
    }
  };

  const handleEdit = (tournament: any) => {
    const normalized = {
      id: tournament.id,
      name: tournament.name,
      date: tournament.date,
      time: tournament.time,
      location: tournament.location,
      prizePool: tournament.prize_pool,
      registrationFee: tournament.registration_fee,
      maxTeams: tournament.max_teams,
      status: tournament.status,
      poster_url: normalizePoster(tournament.poster_url),
      description: tournament.description,
      rules: tournament.rules,
      teamsRegistered: tournament.teams_registered || 0
    };
    setEditingEvent(normalized);
    setFormData(normalized);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`${API_BASE}/tournaments/${id}`, { method: 'DELETE' });
      toast({ title: 'Success', description: 'Tournament deleted successfully' });
      fetchTournaments();
    } catch {
      toast({ title: 'Error', description: 'Failed to delete tournament', variant: 'destructive' });
    }
  };

  const handleAddNew = () => {
    setEditingEvent(null);
    setFormData({
      id: '',
      name: '',
      date: '',
      time: '',
      location: '',
      prizePool: '',
      registrationFee: 249,
      maxTeams: 64,
      status: 'Registration Open',
      poster_url: '',
      description: '',
      rules: '',
      teamsRegistered: 0
    });
    setIsDialogOpen(true);
  };

  const handleEditRegistration = (reg: Registration) => {
    setEditingReg(reg);
    setRegFormData(reg);
    setIsRegDialogOpen(true);
  };

  const handleUpdateRegistration = async () => {
    if (!regFormData.team_name || !regFormData.captain_name) {
      toast({ title: 'Error', description: 'Please fill in required fields', variant: 'destructive' });
      return;
    }
    try {
      await fetch(`${API_BASE}/registrations/${regFormData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regFormData)
      });
      toast({ title: 'Success', description: 'Registration updated successfully' });
      fetchRegistrations();
      setIsRegDialogOpen(false);
      setEditingReg(null);
    } catch {
      toast({ title: 'Error', description: 'Failed to update registration', variant: 'destructive' });
    }
  };

  const getTournamentName = (id: string) => {
    const tournament = tournaments.find(t => t.id === id);
    return tournament?.name || 'Unknown Tournament';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Event Management</h1>
          <p className="text-muted-foreground">Create and manage tournaments</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAddNew}>
              <Plus className="h-4 w-4 mr-2" /> Create Tournament
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingEvent ? 'Edit Tournament' : 'Create New Tournament'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Tournament Name *</Label>
                  <Input value={formData.name} onChange={(e) => handleInputChange('name', e.target.value)} />
                </div>
                <div>
                  <Label>Status</Label>
                  <select value={formData.status} onChange={(e) => handleInputChange('status', e.target.value)} className="w-full px-3 py-2 border border-input rounded-md bg-background">
                    <option value="Registration Open">Registration Open</option>
                    <option value="Coming Soon">Coming Soon</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Date *</Label>
                  <Input type="date" value={formData.date} onChange={(e) => handleInputChange('date', e.target.value)} />
                </div>
                <div>
                  <Label>Time *</Label>
                  <Input type="time" value={formData.time} onChange={(e) => handleInputChange('time', e.target.value)} />
                </div>
              </div>
              <div>
                <Label>Location *</Label>
                <Input value={formData.location} onChange={(e) => handleInputChange('location', e.target.value)} />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Prize Pool *</Label>
                  <Input value={formData.prizePool} onChange={(e) => handleInputChange('prizePool', e.target.value)} />
                </div>
                <div>
                  <Label>Registration Fee</Label>
                  <Input type="number" value={formData.registrationFee} onChange={(e) => handleInputChange('registrationFee', parseInt(e.target.value))} />
                </div>
                <div>
                  <Label>Max Teams</Label>
                  <Input type="number" value={formData.maxTeams} onChange={(e) => handleInputChange('maxTeams', parseInt(e.target.value))} />
                </div>
              </div>
              <div>
                <Label>Poster</Label>
                <div className="flex items-center gap-2">
                  <input type="file" accept="image/*" id="poster-upload" className="hidden" onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const formDataFile = new FormData();
                    formDataFile.append('photo', file);
                    try {
                      const res = await fetch(`${API_BASE}/upload`, { method: 'POST', body: formDataFile });
                      const data = await res.json();
                      if (!res.ok || !data.url) {
                        toast({ title: 'Error', description: data.error || 'Failed to upload poster', variant: 'destructive' });
                        return;
                      }
                      const poster = data.url.startsWith('http') ? data.url : `${backendOrigin}/${data.url.replace(/^\/+/, '')}`;
                      handleInputChange('poster_url', poster);
                    } catch {
                      toast({ title: 'Error', description: 'Failed to upload poster', variant: 'destructive' });
                    }
                  }} />
                  <label htmlFor="poster-upload" className="flex items-center gap-2 cursor-pointer px-3 py-2 border border-input rounded-md bg-background hover:bg-muted transition">
                    <Upload className="h-4 w-4" />
                    <span className="text-sm text-muted-foreground">Upload Poster</span>
                  </label>
                  {formData.poster_url && <img src={formData.poster_url} alt="Poster Preview" className="w-24 h-24 object-cover rounded-md border" />}
                </div>
              </div>
              <div>
                <Label>Description</Label>
                <Textarea value={formData.description} onChange={(e) => handleInputChange('description', e.target.value)} rows={3} />
              </div>
              <div>
                <Label>Rules & Regulations</Label>
                <Textarea value={formData.rules} onChange={(e) => handleInputChange('rules', e.target.value)} rows={3} />
              </div>
              <div className="flex gap-2 pt-4">
                <Button onClick={handleSubmit} className="flex-1">{editingEvent ? 'Update' : 'Create'} Tournament</Button>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="tournaments" className="w-full">
        <TabsList>
          <TabsTrigger value="tournaments">Tournaments</TabsTrigger>
          <TabsTrigger value="registrations">Team Registrations</TabsTrigger>
        </TabsList>
        
        <TabsContent value="tournaments" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {tournaments.map(t => (
              <Card key={t.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-2">{t.name}</CardTitle>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1"><Calendar className="h-4 w-4" />{new Date(t.date).toLocaleDateString()}</div>
                        <div className="flex items-center gap-1"><Clock className="h-4 w-4" />{t.time.slice(0, 5)}</div>
                        <div className="flex items-center gap-1"><MapPin className="h-4 w-4" />{t.location}</div>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${t.status === 'Registration Open' ? 'bg-green-100 text-green-800' : t.status === 'Coming Soon' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>{t.status}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="flex items-center gap-1 text-muted-foreground"><Trophy className="h-4 w-4" /> Prize Pool</div>
                        <p className="font-semibold">{t.prizePool}</p>
                      </div>
                      <div>
                        <div className="flex items-center gap-1 text-muted-foreground"><Users className="h-4 w-4" /> Registration</div>
                        <p className="font-semibold">{t.teamsRegistered}/{t.maxTeams} teams</p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{t.description}</p>
                    <div className="flex gap-2 pt-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(t)} className="flex-1"><Edit className="h-3 w-3 mr-1" /> Edit</Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(t.id)} className="text-red-600 hover:text-red-700"><Trash2 className="h-3 w-3" /></Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {tournaments.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-medium text-muted-foreground">No tournaments created yet</p>
                <p className="text-sm text-muted-foreground mb-4">Start by creating your first tournament</p>
                <Button onClick={handleAddNew}><Plus className="h-4 w-4 mr-2" /> Create Tournament</Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="registrations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Registered Teams</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {registrations.map(reg => (
                  <Card key={reg.id}>
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2 flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-lg">{reg.team_name}</h3>
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${reg.payment_status === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                              {reg.payment_status === 'Paid' ? <CheckCircle className="h-3 w-3 inline mr-1" /> : <XCircle className="h-3 w-3 inline mr-1" />}
                              {reg.payment_status}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">Tournament: {getTournamentName(reg.tournament_id)}</p>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div><span className="font-medium">Captain:</span> {reg.captain_name}</div>
                            <div><span className="font-medium">Amount:</span> ₹{reg.amount}</div>
                            <div><span className="font-medium">Contact:</span> {reg.contact_number}</div>
                            <div><span className="font-medium">Email:</span> {reg.email}</div>
                          </div>
                          <div className="space-y-1 text-sm">
                            <p className="font-medium">Players:</p>
                            <div className="grid grid-cols-2 gap-1 text-muted-foreground">
                              <span>1. {reg.player1}</span>
                              <span>2. {reg.player2}</span>
                              <span>3. {reg.player3}</span>
                              <span>4. {reg.player4}</span>
                              <span>5. {reg.player5}</span>
                            </div>
                          </div>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => handleEditRegistration(reg)}>
                          <Eye className="h-3 w-3 mr-1" /> Edit
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {registrations.length === 0 && (
                  <div className="text-center py-12">
                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-lg font-medium text-muted-foreground">No registrations yet</p>
                    <p className="text-sm text-muted-foreground">Registrations will appear here once teams sign up</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isRegDialogOpen} onOpenChange={setIsRegDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Registration</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Team Name *</Label>
                <Input value={regFormData.team_name} onChange={(e) => handleRegInputChange('team_name', e.target.value)} />
              </div>
              <div>
                <Label>Captain Name *</Label>
                <Input value={regFormData.captain_name} onChange={(e) => handleRegInputChange('captain_name', e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Contact Number</Label>
                <Input value={regFormData.contact_number} onChange={(e) => handleRegInputChange('contact_number', e.target.value)} />
              </div>
              <div>
                <Label>Email</Label>
                <Input type="email" value={regFormData.email} onChange={(e) => handleRegInputChange('email', e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Players</Label>
              {[1, 2, 3, 4, 5].map(i => (
                <Input key={i} placeholder={`Player ${i}`} value={regFormData[`player${i}` as keyof Registration] as string} onChange={(e) => handleRegInputChange(`player${i}` as keyof Registration, e.target.value)} />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Amount</Label>
                <Input type="number" value={regFormData.amount} onChange={(e) => handleRegInputChange('amount', parseInt(e.target.value))} />
              </div>
              <div>
                <Label>Payment Status</Label>
                <select value={regFormData.payment_status} onChange={(e) => handleRegInputChange('payment_status', e.target.value)} className="w-full px-3 py-2 border border-input rounded-md bg-background">
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 pt-4">
              <Button onClick={handleUpdateRegistration} className="flex-1">Update Registration</Button>
              <Button variant="outline" onClick={() => setIsRegDialogOpen(false)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminEventManagement;