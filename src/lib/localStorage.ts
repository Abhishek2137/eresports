// LocalStorage utility for managing app data

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  photo: string;
  contact: string;
  email: string;
}

export interface Tournament {
  id: string;
  name: string;
  date: string;
  time: string;
  location: string;
  prizePool: string;
  description: string;
  rules: string;
  poster: string;
  registrationFee: number;
  status: 'upcoming' | 'past';
  registeredTeams: number;
}

export interface TeamRegistration {
  id: string;
  tournamentId: string;
  tournamentName: string;
  teamName: string;
  playerNames: string[];
  contactNumber: string;
  email: string;
  registrationDate: string;
  paymentStatus: 'pending' | 'completed' | 'failed';
  amount: number;
}

const KEYS = {
  TEAM_MEMBERS: 'esports_team_members',
  TOURNAMENTS: 'esports_tournaments',
  REGISTRATIONS: 'esports_registrations',
};

// Initialize with default data if empty
const initializeDefaultData = () => {
  if (!localStorage.getItem(KEYS.TEAM_MEMBERS)) {
    const defaultMembers: TeamMember[] = [
      {
        id: '1',
        name: 'Arjun Kumar',
        role: 'Founder & Tournament Director',
        photo: '/placeholder.svg',
        contact: '+91 9876543210',
        email: 'arjun@esports.com'
      },
      {
        id: '2',
        name: 'Priya Sharma',
        role: 'Event Manager',
        photo: '/placeholder.svg',
        contact: '+91 9876543211',
        email: 'priya@esports.com'
      },
      {
        id: '3',
        name: 'Rohit Singh',
        role: 'Technical Lead',
        photo: '/placeholder.svg',
        contact: '+91 9876543212',
        email: 'rohit@esports.com'
      },
      {
        id: '4',
        name: 'Sneha Patel',
        role: 'Community Manager',
        photo: '/placeholder.svg',
        contact: '+91 9876543213',
        email: 'sneha@esports.com'
      }
    ];
    localStorage.setItem(KEYS.TEAM_MEMBERS, JSON.stringify(defaultMembers));
  }

  if (!localStorage.getItem(KEYS.TOURNAMENTS)) {
    const defaultTournaments: Tournament[] = [
      {
        id: '1',
        name: 'BGMI Championship 2024',
        date: '2024-03-15',
        time: '10:00 AM',
        location: 'Online',
        prizePool: '₹50,000',
        description: 'Join the biggest BGMI tournament of the season! Compete with the best teams across India.',
        rules: '1. Squad Format (4 players)\n2. TPP Mode Only\n3. Erangel & Miramar Maps\n4. Best of 6 Matches',
        poster: '/src/assets/bgmi-showdown-poster.jpg',
        registrationFee: 249,
        status: 'upcoming',
        registeredTeams: 32
      },
      {
        id: '2',
        name: 'Engineers Cup Valorant',
        date: '2024-03-20',
        time: '2:00 PM',
        location: 'Engineering College Campus',
        prizePool: '₹75,000',
        description: 'Exclusive Valorant tournament for engineering students. Show your tactical skills!',
        rules: '1. 5v5 Format\n2. Best of 3 Maps\n3. Standard Competitive Rules\n4. Valid College ID Required',
        poster: '/src/assets/engineers-cup-poster.jpg',
        registrationFee: 249,
        status: 'upcoming',
        registeredTeams: 16
      },
      {
        id: '3',
        name: 'Free Fire Pro League',
        date: '2024-02-28',
        time: '4:00 PM',
        location: 'Online',
        prizePool: '₹30,000',
        description: 'Fast-paced Free Fire action with top teams competing for glory!',
        rules: '1. Squad Format (4 players)\n2. Ranked Mode\n3. Best of 4 Matches\n4. Bermuda Map Only',
        poster: '/src/assets/pro-league-poster.jpg',
        registrationFee: 249,
        status: 'past',
        registeredTeams: 48
      }
    ];
    localStorage.setItem(KEYS.TOURNAMENTS, JSON.stringify(defaultTournaments));
  }

  if (!localStorage.getItem(KEYS.REGISTRATIONS)) {
    localStorage.setItem(KEYS.REGISTRATIONS, JSON.stringify([]));
  }
};

// Team Members
export const getTeamMembers = (): TeamMember[] => {
  initializeDefaultData();
  const data = localStorage.getItem(KEYS.TEAM_MEMBERS);
  return data ? JSON.parse(data) : [];
};

export const saveTeamMembers = (members: TeamMember[]): void => {
  localStorage.setItem(KEYS.TEAM_MEMBERS, JSON.stringify(members));
};

export const addTeamMember = (member: TeamMember): void => {
  const members = getTeamMembers();
  members.push(member);
  saveTeamMembers(members);
};

export const updateTeamMember = (id: string, updatedMember: Partial<TeamMember>): void => {
  const members = getTeamMembers();
  const index = members.findIndex(m => m.id === id);
  if (index !== -1) {
    members[index] = { ...members[index], ...updatedMember };
    saveTeamMembers(members);
  }
};

export const deleteTeamMember = (id: string): void => {
  const members = getTeamMembers();
  saveTeamMembers(members.filter(m => m.id !== id));
};

// Tournaments
export const getTournaments = (): Tournament[] => {
  initializeDefaultData();
  const data = localStorage.getItem(KEYS.TOURNAMENTS);
  return data ? JSON.parse(data) : [];
};

export const getTournamentById = (id: string): Tournament | null => {
  const tournaments = getTournaments();
  return tournaments.find(t => t.id === id) || null;
};

export const saveTournaments = (tournaments: Tournament[]): void => {
  localStorage.setItem(KEYS.TOURNAMENTS, JSON.stringify(tournaments));
};

export const addTournament = (tournament: Tournament): void => {
  const tournaments = getTournaments();
  tournaments.push(tournament);
  saveTournaments(tournaments);
};

export const updateTournament = (id: string, updatedTournament: Partial<Tournament>): void => {
  const tournaments = getTournaments();
  const index = tournaments.findIndex(t => t.id === id);
  if (index !== -1) {
    tournaments[index] = { ...tournaments[index], ...updatedTournament };
    saveTournaments(tournaments);
  }
};

export const deleteTournament = (id: string): void => {
  const tournaments = getTournaments();
  saveTournaments(tournaments.filter(t => t.id !== id));
};

// Registrations
export const getRegistrations = (): TeamRegistration[] => {
  initializeDefaultData();
  const data = localStorage.getItem(KEYS.REGISTRATIONS);
  return data ? JSON.parse(data) : [];
};

export const saveRegistrations = (registrations: TeamRegistration[]): void => {
  localStorage.setItem(KEYS.REGISTRATIONS, JSON.stringify(registrations));
};

export const addRegistration = (registration: TeamRegistration): void => {
  const registrations = getRegistrations();
  registrations.push(registration);
  saveRegistrations(registrations);
  
  // Update tournament registered teams count
  const tournaments = getTournaments();
  const tournament = tournaments.find(t => t.id === registration.tournamentId);
  if (tournament) {
    tournament.registeredTeams = (tournament.registeredTeams || 0) + 1;
    saveTournaments(tournaments);
  }
};

export const updateRegistration = (id: string, updatedRegistration: Partial<TeamRegistration>): void => {
  const registrations = getRegistrations();
  const index = registrations.findIndex(r => r.id === id);
  if (index !== -1) {
    registrations[index] = { ...registrations[index], ...updatedRegistration };
    saveRegistrations(registrations);
  }
};
