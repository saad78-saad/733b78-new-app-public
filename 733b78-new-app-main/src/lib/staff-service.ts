export interface StaffMember {
  id: string;
  username: string;
  password: string;
  name: string;
  email: string;
  phone: string;
  role: 'doctor' | 'receptionist';
  specialization?: string;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

class StaffService {
  private readonly STAFF_KEY = 'clinic_staff';

  getStaff(): StaffMember[] {
    try {
      const data = localStorage.getItem(this.STAFF_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading staff:', error);
      return [];
    }
  }

  addStaffMember(staffData: Omit<StaffMember, 'id' | 'createdAt' | 'updatedAt'>): StaffMember | null {
    try {
      console.log('➕ Adding new staff member:', staffData.name);
      
      const staff = this.getStaff();
      
      // Check if username already exists
      const existingUsername = staff.find(s => s.username.toLowerCase() === staffData.username.toLowerCase());
      if (existingUsername) {
        console.error('❌ Username already exists:', staffData.username);
        throw new Error('Username already exists');
      }

      // Check if email already exists
      const existingEmail = staff.find(s => s.email.toLowerCase() === staffData.email.toLowerCase());
      if (existingEmail) {
        console.error('❌ Email already exists:', staffData.email);
        throw new Error('Email already exists');
      }

      const newStaff: StaffMember = {
        ...staffData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      staff.push(newStaff);
      localStorage.setItem(this.STAFF_KEY, JSON.stringify(staff));
      
      console.log('✅ Staff member added successfully:', {
        id: newStaff.id,
        username: newStaff.username,
        email: newStaff.email,
        role: newStaff.role,
        isActive: newStaff.isActive
      });
      
      // Dispatch custom event for immediate UI update
      window.dispatchEvent(new CustomEvent('staffUpdated'));
      
      return newStaff;
    } catch (error) {
      console.error('❌ Error adding staff member:', error);
      return null;
    }
  }

  updateStaffMember(id: string, updates: Partial<StaffMember>): boolean {
    try {
      const staff = this.getStaff();
      const index = staff.findIndex(s => s.id === id);
      
      if (index === -1) return false;

      // Check if username is being changed and already exists
      if (updates.username && updates.username !== staff[index].username) {
        if (staff.find(s => s.username === updates.username && s.id !== id)) {
          throw new Error('Username already exists');
        }
      }

      staff[index] = {
        ...staff[index],
        ...updates,
        updatedAt: new Date().toISOString()
      };

      localStorage.setItem(this.STAFF_KEY, JSON.stringify(staff));
      
      // Dispatch custom event for immediate UI update
      window.dispatchEvent(new CustomEvent('staffUpdated'));
      
      return true;
    } catch (error) {
      console.error('Error updating staff member:', error);
      return false;
    }
  }

  deleteStaffMember(id: string): boolean {
    try {
      const staff = this.getStaff();
      const filteredStaff = staff.filter(s => s.id !== id);
      
      localStorage.setItem(this.STAFF_KEY, JSON.stringify(filteredStaff));
      
      // Dispatch custom event for immediate UI update
      window.dispatchEvent(new CustomEvent('staffUpdated'));
      
      return true;
    } catch (error) {
      console.error('Error deleting staff member:', error);
      return false;
    }
  }

  getStaffMember(id: string): StaffMember | null {
    const staff = this.getStaff();
    return staff.find(s => s.id === id) || null;
  }

  authenticateStaff(usernameOrEmail: string, password: string): StaffMember | null {
    try {
      console.log('🔍 Attempting staff authentication for:', usernameOrEmail);
      
      const staff = this.getStaff();
      console.log('📋 Total staff members:', staff.length);
      console.log('📋 Active staff members:', staff.filter(s => s.isActive).length);
      
      // Find staff member by username or email
      const member = staff.find(s => {
        const matchesUsername = s.username.toLowerCase() === usernameOrEmail.toLowerCase();
        const matchesEmail = s.email.toLowerCase() === usernameOrEmail.toLowerCase();
        const isActive = s.isActive;
        const passwordMatches = s.password === password;
        
        console.log(`👤 Checking ${s.name}:`, {
          username: s.username,
          email: s.email,
          matchesUsername,
          matchesEmail,
          isActive,
          passwordMatches: passwordMatches ? '✅' : '❌'
        });
        
        return (matchesUsername || matchesEmail) && isActive && passwordMatches;
      });
      
      if (member) {
        console.log('✅ Authentication successful for:', member.name);
        
        // Update last login time
        this.updateStaffMember(member.id, {
          updatedAt: new Date().toISOString()
        });
        
        return member;
      } else {
        console.log('❌ Authentication failed - no matching staff member found');
        return null;
      }
    } catch (error) {
      console.error('❌ Error during staff authentication:', error);
      return null;
    }
  }

  getDoctors(): StaffMember[] {
    return this.getStaff().filter(s => s.role === 'doctor' && s.isActive);
  }

  getReceptionists(): StaffMember[] {
    return this.getStaff().filter(s => s.role === 'receptionist' && s.isActive);
  }
}

export const staffService = new StaffService();