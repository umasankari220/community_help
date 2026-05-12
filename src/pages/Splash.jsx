import React from 'react';

export default function Splash() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-4">
        <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 text-transparent bg-clip-text">
          CommunityHelp
        </div>
        <div className="flex items-center gap-3 text-gray-600">
          <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
          <span className="text-sm font-medium">Checking your session…</span>
        </div>
      </div>
    </div>
  );
}

