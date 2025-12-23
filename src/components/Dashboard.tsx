import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axiosConfig';
import Header from './ui/Header';
import PatientDashboard from './PatientDashboard';

interface UserData {
  id: number;
  name: string;
  username: string;
  role: string;
  isactive: boolean;
  createddate: string;
}

const Dashboard: React.FC = () => {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await axiosInstance.get('/users/me');
        setUserData(response.data);
      } catch (error) {
        console.error('Error fetching user data:', error);
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [navigate]);

 

  const renderDashboard = () => {
    const role = sessionStorage.getItem('role');
    
    switch (role) {
      case 'admin':
        return (
          <div>
            <h2 className="text-2xl font-bold mb-4">Admin Dashboard</h2>
            <p className="mb-4">Manage users, view reports, and system settings.</p>
            {/* Admin specific content */}
          </div>
        );
      case 'doctor':
        return (
          <div>
            <h2 className="text-2xl font-bold mb-4">Doctor Dashboard</h2>
            <p className="mb-4">View patients, appointments, and medical records.</p>
            {/* Doctor specific content */}
          </div>
        );
      case 'patient':
        return (
          <>
            <PatientDashboard />
            {/* <h2 className="text-2xl font-bold mb-4">Patient Dashboard</h2>
            <p className="mb-4">View appointments, medical history, and prescriptions.</p> */}
            {/* Patient specific content */}
          </>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-300 flex flex-col">
     
      
         
               <Header title="MediBot" subtitle={"'Medizinischer Assistent"} />
           
           <div className="flex-1 flex">
             {renderDashboard()}
           </div>
         
       
     

      {/* <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white shadow rounded-lg p-6">
           
            {userData && (
              <div className="mt-6 border-t pt-6">
                <h3 className="text-lg font-medium mb-2">User Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Name</p>
                    <p className="font-medium">{userData.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Username</p>
                    <p className="font-medium">{userData.username}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Role</p>
                    <p className="font-medium capitalize">{userData.role}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <p className="font-medium">
                      {userData.isactive ? 'Active' : 'Inactive'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main> */}
    </div>
  );
};

export default Dashboard;