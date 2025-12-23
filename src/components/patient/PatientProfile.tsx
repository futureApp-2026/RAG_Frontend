import React, { useState, useEffect } from 'react';
import { Patient } from '../../types';
import { Button } from '../ui/Button';
//import { User, Mail, Phone, Calendar, Edit3, Globe, Loader2 } from 'lucide-react';
import { User,  Edit3, Globe, Loader2 } from 'lucide-react';
import axiosInstance from '../../utils/axiosConfig';
interface PatientProfileProps {
  patient?: Patient;
  onUpdatePatient?: (patient: Patient) => void;
  language: 'de' | 'en';
}

export const PatientProfile: React.FC<PatientProfileProps> = ({
  patient: initialPatient,
  onUpdatePatient,
  language,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(!initialPatient);
  const [patient, setPatient] = useState<Patient | null>(initialPatient || null);
  const [formData, setFormData] = useState({
    name: initialPatient?.name || '',
   // email: initialPatient?.email || '',
   // phone: initialPatient?.phone || '',
   // dateOfBirth: initialPatient?.dateOfBirth || '',
  });

  // Fetch patient data from backend if not provided
  useEffect(() => {
    const fetchPatientData = async () => {
      if (!initialPatient) {
        try {
          setIsLoading(true);
          const token = sessionStorage.getItem('token');
          const userId = sessionStorage.getItem('user_id');
          
          if (!token || !userId) {
            console.error('No authentication token found');
            return;
          }
            const response = await axiosInstance.get(`/users/${userId}`, {
         // const response = await fetch(`http://localhost:8000/api/users/${userId}`, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });

          if (response.status !== 200) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          const userData = response.data;
          
          // Transform backend user data to match Patient type
          const patientData: Patient = {
            id: userData.id,
            name: userData.name,
            //  email: userData.username, // Using username as email from your backend
            // phone: '', // Phone not in your backend schema
            //dateOfBirth: '', // Date of birth not in your backend schema
            language: language,
            email: '',
            dateOfBirth: '',
            createdAt: ''
          };
          
          setPatient(patientData);
          setFormData({
            name: patientData.name,
          //  email: patientData.email,
          //  phone: patientData.phone || '',
           // dateOfBirth: patientData.dateOfBirth,
          });
        } catch (error) {
          console.error('Error fetching patient data:', error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchPatientData();
  }, [initialPatient, language]);

  // Update form data when patient changes
  useEffect(() => {
    if (patient) {
      setFormData({
        name: patient.name,
      ////  email: patient.email,
       // phone: patient.phone || '',
       // dateOfBirth: patient.dateOfBirth,
      });
    }
  }, [patient]);

  const handleSave = async () => {
    if (!patient) return;

    try {
      setIsLoading(true);
      const token = sessionStorage.getItem('token');
      const userId = sessionStorage.getItem('user_id');
      
      if (!token || !userId) {
        console.error('No authentication token found');
        return;
      }

      // Prepare update data matching your UserUpdate schema
      const updateData = {
        name: formData.name,
        // Note: Backend doesn't have email/phone/dateOfBirth fields in UserUpdate schema
        // You might need to extend your backend to support these fields
      };

      const response = await fetch(`http://localhost:8000/api/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const updatedUser = await response.json();
      
      // Update local patient state
      const updatedPatient: Patient = {
        ...patient,
        name: updatedUser.name,
        email: updatedUser.username, // Using username as email
      };
      
      setPatient(updatedPatient);
      
      // Call parent callback if provided
      if (onUpdatePatient) {
        onUpdatePatient(updatedPatient);
      }
      
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating patient:', error);
      // Revert form data on error
      setFormData({
        name: patient.name,
      //  email: patient.email,
       // phone: patient.phone || '',
      //  dateOfBirth: patient.dateOfBirth,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (patient) {
      setFormData({
        name: patient.name,
     //   email: patient.email,
      ////  phone: patient.phone || '',
     //   dateOfBirth: patient.dateOfBirth,
      });
    }
    setIsEditing(false);
  };

  const translations = {
    de: {
      title: 'Patientenprofil',
      name: 'Name',
      email: 'E-Mail',
      phone: 'Telefon',
      birthDate: 'Geburtsdatum',
      edit: 'Bearbeiten',
      save: 'Speichern',
      cancel: 'Abbrechen',
      language: 'Sprache',
      personalInfo: 'Persönliche Informationen',
      loading: 'Lädt...',
      error: 'Fehler beim Laden der Daten',
    },
    en: {
      title: 'Patient Profile',
      name: 'Name',
      email: 'Email',
      phone: 'Phone',
      birthDate: 'Date of Birth',
      edit: 'Edit',
      save: 'Save',
      cancel: 'Cancel',
      language: 'Language',
      personalInfo: 'Personal Information',
      loading: 'Loading...',
      error: 'Error loading data',
    },
  };

  const t = translations[language];

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-full bg-gray-300 p-6">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white/80 backdrop-blur-md rounded-[10px] p-8 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
            <span className="ml-3 text-gray-700">{t.loading}</span>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (!patient) {
    return (
      <div className="min-h-full bg-gray-300 p-6">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white/80 backdrop-blur-md rounded-[10px] p-8 text-center">
            <p className="text-red-500">{t.error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-gray-300 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-md rounded-[10px] p-8 mb-6 shadow-sm border border-gray-200/60">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl font-bold text-gray-900">{t.title}</h1>
            {!isEditing && (
              <Button 
                onClick={() => setIsEditing(true)} 
                variant="outline"
                icon={Edit3}
                className="rounded-[10px] border-gray-300 hover:bg-gray-50"
              >
                {t.edit}
              </Button>
            )}
          </div>
          <p className="text-gray-500 text-lg">{t.personalInfo}</p>
        </div>

        {/* Profile Card */}
        <div className="bg-white/80 backdrop-blur-md rounded-[10px] shadow-sm border border-gray-200/60 overflow-hidden">
          {/* Profile Sections */}
          <div className="divide-y divide-gray-200/60">
            {/* Name Section */}
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-[10px] flex items-center justify-center shadow-sm">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    {t.name}
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-300/60 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 text-gray-900"
                      placeholder={t.name}
                    />
                  ) : (
                    <p className="text-gray-900 text-lg font-medium">{patient.name}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Email Section */}
            {/* <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-[10px] flex items-center justify-center shadow-sm">
                  <Mail className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    {t.email}
                  </label>
                  {isEditing ? (
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-300/60 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 text-gray-900"
                      placeholder={t.email}
                      disabled // Disabled since email is username and might not be editable
                    />
                  ) : (
                    <p className="text-gray-900 text-lg">{patient.email}</p>
                  )}
                </div>
              </div>
            </div> */}

            {/* Phone Section */}
            {/* <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-[10px] flex items-center justify-center shadow-sm">
                  <Phone className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    {t.phone}
                  </label>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-300/60 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 text-gray-900"
                      placeholder={t.phone}
                    />
                  ) : (
                    <p className="text-gray-900 text-lg">{patient.phone || '-'}</p>
                  )}
                </div>
              </div>
            </div> */}

            {/* Date of Birth Section */}
            {/* <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-[10px] flex items-center justify-center shadow-sm">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    {t.birthDate}
                  </label>
                  {isEditing ? (
                    <input
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-300/60 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 text-gray-900"
                    />
                  ) : patient.dateOfBirth ? (
                    <p className="text-gray-900 text-lg">
                      {new Date(patient.dateOfBirth).toLocaleDateString(language === 'de' ? 'de-DE' : 'en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  ) : (
                    <p className="text-gray-900 text-lg">-</p>
                  )}
                </div>
              </div>
            </div> */}

            {/* Language Section */}
            <div className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-[10px] flex items-center justify-center shadow-sm">
                  <Globe className="w-6 h-6 text-white" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    {t.language}
                  </label>
                  <p className="text-gray-900 text-lg">
                    {patient.language === 'de' ? 'Deutsch 🇩🇪' : 'English 🇺🇸'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Edit Actions */}
          {isEditing && (
            <div className="bg-gray-50/80 p-6 border-t border-gray-200/60">
              <div className="flex gap-3 justify-end">
                <Button 
                  onClick={handleCancel} 
                  variant="outline"
                  className="rounded-[10px] border-gray-300 hover:bg-gray-100 px-6"
                  disabled={isLoading}
                >
                  {t.cancel}
                </Button>
                <Button 
                  onClick={handleSave} 
                  variant="primary"
                  className="rounded-[10px] bg-gradient-to-br from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 px-6 shadow-sm"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t.save}
                    </>
                  ) : (
                    t.save
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Status Bar */}
        <div className="mt-6 flex items-center justify-center space-x-4 text-sm text-gray-500">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span>{language === 'de' ? 'Aktiv' : 'Active'}</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
            <span>{language === 'de' ? 'Verifiziert' : 'Verified'}</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <span>{language === 'de' ? 'Online' : 'Online'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};