
import React from 'react';
import { Person } from '../types';

interface UserCardProps {
  person: Person;
}

const UserCard: React.FC<UserCardProps> = ({ person }) => {
  const placeholderPhoto = `https://picsum.photos/seed/${person.idNumber}/200`;

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 hover:shadow-md transition-shadow duration-300">
      <img
        src={person.profilePhotoUrl || placeholderPhoto}
        alt={person.fullName}
        className="w-24 h-24 rounded-full object-cover border-4 border-gray-100"
      />
      <div className="text-center sm:text-left">
        <h2 className="text-2xl font-bold text-gray-800">{person.fullName}</h2>
        <div className="mt-2 space-y-1 text-gray-600">
          <p>
            <span className="font-semibold">ID Number:</span> {person.idNumber}
          </p>
          <p>
            <span className="font-semibold">Membership Number:</span> {person.membershipNumber}
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserCard;
