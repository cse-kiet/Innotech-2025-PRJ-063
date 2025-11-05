import { useState } from 'react';

function EmergencyContactModal({ onClose, onSubmit }) {
  const [contact, setContact] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!contact) {
      alert('Please enter an emergency contact number');
      return;
    }

    if (contact.length < 10) {
      alert('Please enter a valid phone number');
      return;
    }

    onSubmit(contact);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-2xl font-bold"
        >
          &times;
        </button>

        <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-6">
          Emergency Contact
        </h2>

        <p className="text-gray-600 mb-6">
          For your safety, please provide an emergency contact number. We will alert them if you don't reach your destination on time.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Emergency Contact Number
            </label>
            <input
              type="tel"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Enter 10-digit mobile number"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary focus:outline-none transition duration-200"
              required
              pattern="[0-9]{10}"
              maxLength="10"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-primary to-secondary hover:from-indigo-600 hover:to-purple-600 text-white font-semibold py-4 rounded-xl transition duration-300 shadow-lg"
          >
            Start Safe Journey
          </button>
        </form>
      </div>
    </div>
  );
}

export default EmergencyContactModal;
