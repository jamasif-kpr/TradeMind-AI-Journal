import { Trade, User } from '../types';

// Simulate a database delay for realism
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// --- Auth Services ---

export const registerUser = async (name: string, email: string, password: string): Promise<User> => {
  await delay(800);
  const usersStr = localStorage.getItem('tm_users');
  const users: User[] = usersStr ? JSON.parse(usersStr) : [];
  
  // Simple check if user exists (mock)
  if (users.find(u => u.email === email)) {
    throw new Error("User already exists");
  }

  const newUser: User = {
    id: crypto.randomUUID(),
    email,
    name,
    joinedDate: new Date().toISOString()
  };

  users.push(newUser);
  localStorage.setItem('tm_users', JSON.stringify(users));
  
  // Store password separately (In a real app, this would be hashed on server)
  // This is just a mock for local functionality
  localStorage.setItem(`tm_pass_${newUser.id}`, password);

  return newUser;
};

export const loginUser = async (email: string, password: string): Promise<User> => {
  await delay(800);
  const usersStr = localStorage.getItem('tm_users');
  const users: User[] = usersStr ? JSON.parse(usersStr) : [];
  
  const user = users.find(u => u.email === email);
  
  if (!user) throw new Error("User not found");
  
  const storedPass = localStorage.getItem(`tm_pass_${user.id}`);
  if (storedPass !== password) throw new Error("Invalid password");

  return user;
};

// --- Data Services ---

export const getTradesForUser = (userId: string): Trade[] => {
  const allTradesStr = localStorage.getItem('tm_trades');
  const allTrades: Trade[] = allTradesStr ? JSON.parse(allTradesStr) : [];
  return allTrades.filter(t => t.userId === userId);
};

export const saveTradeToStorage = (trade: Trade): void => {
  const allTradesStr = localStorage.getItem('tm_trades');
  const allTrades: Trade[] = allTradesStr ? JSON.parse(allTradesStr) : [];
  
  const existingIndex = allTrades.findIndex(t => t.id === trade.id);
  
  if (existingIndex >= 0) {
    allTrades[existingIndex] = trade;
  } else {
    allTrades.push(trade);
  }
  
  localStorage.setItem('tm_trades', JSON.stringify(allTrades));
};

export const deleteTradeFromStorage = (tradeId: string): void => {
  const allTradesStr = localStorage.getItem('tm_trades');
  let allTrades: Trade[] = allTradesStr ? JSON.parse(allTradesStr) : [];
  
  allTrades = allTrades.filter(t => t.id !== tradeId);
  localStorage.setItem('tm_trades', JSON.stringify(allTrades));
};
