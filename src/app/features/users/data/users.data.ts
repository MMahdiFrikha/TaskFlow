import { User } from '../models/user.model';

export const USERS: User[] = [
  {
    id: 1,
    name: 'Amira Ben Salah',
    email: 'Amira@TaskFlow.tn',
    role: 'Développeur',
    active: true
  },
  {
    id: 2,
    name: 'Youssef Trabelsi',
    email: 'Youssef.Trabelsi@TaskFlow.tn',
    role: 'Chef de projet',
    active: true
  },
  {
    id: 3,
    name: 'Sarra Mansouri',
    email: 'SARRA.MANSOURI@TASKFLOW.TN',
    role: 'Designer',
    active: false
  },
  {
    id: 4,
    name: 'karim',
    email: 'Karim@TaskFlow.tn',
    role: 'Testeur',
    active: true
  }
];
