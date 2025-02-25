import React, { useState } from 'react';

const PlatformSelector = () => {
  const [platforms, setPlatforms] = useState([
    { id: 1, name: 'Deepseek', selected: false },
    { id: 2, name: 'Kimi Moonshot', selected: true },
    { id: 3, name: 'Claude', selected: false },
    { id: 4, name: 'ChatGPT', selected: false },
    { id: 5, name: 'Google Gemini', selected: false },
    { id: 6, name: 'Mistral AI', selected: false },
    { id: 7, name: 'Replit', selected: false },
    { id: 8, name: 'Vercel V0', selected: false }
  ]);
  
  const [searchInput, setSearchInput] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  
  const togglePlatform = (id) => {
    setPlatforms(platforms.map(p => 
      p.id === id ? {...p, selected: !p.selected} : p
    ));
  };
  
  const removeSelected = () => {
    setPlatforms(platforms.map(p => 
      p.selected ? {...p, selected: false} : p
    ));
  };
  
  const filteredPlatforms = platforms.filter(p => 
    p.name.toLowerCase().includes(searchInput.toLowerCase())
  );
  
  const selectedCount = platforms.filter(p => p.selected).length;
  
  return (
    <div className="max-w-xl mx-auto bg-white rounded-xl shadow-md overflow-hidden p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Supported Platforms</h2>
        <div className="flex space-x-2">
          <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
            {selectedCount} selected
          </span>
        </div>
      </div>
      
      <div className="relative mb-6">
        <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
          <div className="pl-3 pr-2 text-gray-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>
          </div>
          <input
            type="text"
            className="w-full py-2 px-2 focus:outline-none"
            placeholder="Search platforms..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onFocus={() => setShowDropdown(true)}
          />
        </div>
        
        {showDropdown && searchInput && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg">
            {filteredPlatforms.length > 0 ? (
              filteredPlatforms.map((platform) => (
                <div 
                  key={platform.id}
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer flex items-center"
                  onClick={() => togglePlatform(platform.id)}
                >
                  <span>{platform.name}</span>
                </div>
              ))
            ) : (
              <div className="px-4 py-2 text-gray-500">No platforms found</div>
            )}
          </div>
        )}
      </div>
      
      <div className="flex flex-wrap gap-2 mb-6">
        {platforms.filter(p => p.selected).map((platform) => (
          <div 
            key={platform.id}
            className="flex items-center bg-blue-500 text-white px-3 py-2 rounded-full text-sm"
          >
            {platform.name}
            <button 
              className="ml-2 focus:outline-none"
              onClick={() => togglePlatform(platform.id)}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-6">
        {platforms.filter(p => !p.selected).map((platform) => (
          <button
            key={platform.id}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-sm transition-colors"
            onClick={() => togglePlatform(platform.id)}
          >
            {platform.name}
          </button>
        ))}
      </div>
      
      <div className="flex flex-col sm:flex-row gap-3">
        <button 
          className={`flex-1 py-3 rounded-lg text-sm font-medium transition-colors ${
            selectedCount > 0 
              ? 'bg-red-100 text-red-600 hover:bg-red-200' 
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
          onClick={removeSelected}
          disabled={selectedCount === 0}
        >
          Remove Selected
        </button>
        <button 
          className="flex-1 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
        >
          Add Current Website
        </button>
      </div>
    </div>
  );
};

export default PlatformSelector;
