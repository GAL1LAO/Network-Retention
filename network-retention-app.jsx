import React, { useState, useRef, useEffect } from 'react';
import { X, Plus, Search, MessageCircle, Users, Check, Calendar, Phone, Mail, Briefcase, Linkedin, Twitter, Edit2, Trash2, ArrowLeft, User } from 'lucide-react';

// Sample data
const sampleContacts = [
  {
    id: 1,
    name: "Sarah Johnson",
    photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
    email: "sarah.j@example.com",
    phone: "+1 234 567 8901",
    company: "Tech Corp",
    position: "Senior Designer",
    relationship: "Best Friend",
    layer: 1,
    angle: 45,
    lastContact: "2024-12-01",
    linkedin: "linkedin.com/in/sarahjohnson",
    twitter: "@sarahj",
    notes: [
      { id: 1, date: "2024-12-01", content: "Discussed new design project. She's interested in collaboration.", tags: ["work", "project"] },
      { id: 2, date: "2024-11-15", content: "Birthday lunch - mentioned wanting to travel to Japan next year.", tags: ["personal"] }
    ],
    todos: [
      { id: 1, text: "Send portfolio examples", completed: false, dueDate: "2024-12-15" },
      { id: 2, text: "Introduce to marketing team", completed: true, dueDate: "2024-11-20" }
    ]
  },
  {
    id: 2,
    name: "Michael Chen",
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop",
    email: "m.chen@startup.io",
    phone: "+1 234 567 8902",
    company: "StartupXYZ",
    position: "CTO",
    relationship: "Close Friend",
    layer: 2,
    angle: 120,
    lastContact: "2024-11-28",
    linkedin: "linkedin.com/in/michaelchen",
    notes: [
      { id: 1, date: "2024-11-28", content: "Coffee meeting. Talked about AI trends and his new startup idea.", tags: ["business", "ai"] }
    ],
    todos: [
      { id: 1, text: "Review his pitch deck", completed: false, dueDate: "2024-12-10" }
    ]
  },
  {
    id: 3,
    name: "Emma Wilson",
    photo: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop",
    email: "emma.w@corp.com",
    phone: "+1 234 567 8903",
    company: "Big Corp",
    position: "Marketing Manager",
    relationship: "Acquaintance",
    layer: 3,
    angle: 200,
    lastContact: "2024-10-15",
    linkedin: "linkedin.com/in/emmawilson",
    notes: [
      { id: 1, date: "2024-10-15", content: "Met at conference. Interested in marketing collaboration.", tags: ["networking", "marketing"] }
    ],
    todos: []
  },
  {
    id: 4,
    name: "David Park",
    photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop",
    email: "d.park@finance.com",
    phone: "+1 234 567 8904",
    company: "Finance Inc",
    position: "Financial Analyst",
    relationship: "Best Friend",
    layer: 1,
    angle: 135,
    lastContact: "2024-12-03",
    notes: [
      { id: 1, date: "2024-12-03", content: "Lunch discussion about investment opportunities.", tags: ["finance"] }
    ],
    todos: [
      { id: 1, text: "Send investment research", completed: false, dueDate: "2024-12-08" }
    ]
  },
  {
    id: 5,
    name: "Lisa Martinez",
    photo: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=150&h=150&fit=crop",
    email: "lisa.m@agency.com",
    company: "Creative Agency",
    position: "Creative Director",
    relationship: "Close Friend",
    layer: 2,
    angle: 270,
    lastContact: "2024-11-20",
    notes: [],
    todos: []
  }
];

const NetworkGraph = ({ contacts, onContactClick, currentUser, layerNames, onLayerNamesUpdate }) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredContact, setHoveredContact] = useState(null);
  const [contactPositions, setContactPositions] = useState({});
  const [draggingContact, setDraggingContact] = useState(null);
  const [hasDragged, setHasDragged] = useState(false);
  const [maxLayers, setMaxLayers] = useState(4);
  const [showAddLayerButton, setShowAddLayerButton] = useState(false);
  const [addLayerButtonPos, setAddLayerButtonPos] = useState({ x: 0, y: 0 });
  const [showLayerNameModal, setShowLayerNameModal] = useState(false);
  const [newLayerName, setNewLayerName] = useState('');
  const [imageErrors, setImageErrors] = useState({});
  const containerRef = useRef(null);

  // Auto-fit zoom to show all content
  useEffect(() => {
    if (containerRef.current) {
      const maxLayer = Math.max(...contacts.map(c => c.layer || 0), maxLayers);
      const maxRadius = maxLayer * 100 + 150; // Increased padding
      const containerWidth = containerRef.current.clientWidth;
      const containerHeight = containerRef.current.clientHeight;
      
      // Calculate zoom to fit with generous padding
      const zoomX = containerWidth / (maxRadius * 2.5);
      const zoomY = containerHeight / (maxRadius * 2.5);
      const autoZoom = Math.min(zoomX, zoomY, 1); // Don't zoom in beyond 100%
      
      setZoom(autoZoom);
    }
  }, [maxLayers, contacts]);

  // Initialize contact positions
  useEffect(() => {
    const initialPositions = {};
    contacts.forEach(contact => {
      if (!contact.layer || contact.layer === 0) {
        // Unconnected contacts appear outside all rings
        const angleRad = (contact.angle * Math.PI) / 180;
        const distance = 450; // Outside all layers
        initialPositions[contact.id] = {
          x: Math.cos(angleRad) * distance,
          y: Math.sin(angleRad) * distance
        };
      } else {
        // Position contacts within their layer, not on the border
        const baseDistance = contact.layer * 100 - 30; // 30px offset from border to stay inside
        const angleRad = (contact.angle * Math.PI) / 180;
        initialPositions[contact.id] = {
          x: Math.cos(angleRad) * baseDistance,
          y: Math.sin(angleRad) * baseDistance
        };
      }
    });
    setContactPositions(initialPositions);
  }, [contacts]);

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY * -0.001;
    const newZoom = Math.min(Math.max(0.5, zoom + delta), 2);
    setZoom(newZoom);
  };

  const handleMouseDown = (e) => {
    if (e.target.tagName === 'svg' || e.target.closest('.graph-background')) {
      setIsPanning(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e) => {
    if (isPanning) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    } else if (draggingContact) {
      setHasDragged(true); // Mark that actual dragging occurred
      
      const rect = e.currentTarget.getBoundingClientRect();
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const newX = (e.clientX - rect.left - centerX - pan.x) / zoom;
      const newY = (e.clientY - rect.top - centerY - pan.y) / zoom;
      
      setContactPositions(prev => ({
        ...prev,
        [draggingContact]: { x: newX, y: newY }
      }));

      // Check if hovering over outer layer to show add layer button
      const distance = Math.sqrt(newX * newX + newY * newY);
      const outerLayerDistance = maxLayers * 100;
      const isNearOuter = distance > outerLayerDistance - 50 && distance < outerLayerDistance + 50;
      setShowAddLayerButton(isNearOuter);
      
      if (isNearOuter) {
        const angle = Math.atan2(newY, newX);
        setAddLayerButtonPos({
          x: Math.cos(angle) * (outerLayerDistance + 60),
          y: Math.sin(angle) * (outerLayerDistance + 60)
        });
      }
    } else {
      // Check mouse position even when not dragging
      const rect = e.currentTarget.getBoundingClientRect();
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const mouseX = (e.clientX - rect.left - centerX - pan.x) / zoom;
      const mouseY = (e.clientY - rect.top - centerY - pan.y) / zoom;
      
      const distance = Math.sqrt(mouseX * mouseX + mouseY * mouseY);
      const outerLayerDistance = maxLayers * 100;
      
      // Show button when hovering near the outer edge (wider zone)
      const isNearOuter = distance > outerLayerDistance - 60 && distance < outerLayerDistance + 60;
      setShowAddLayerButton(isNearOuter);
      
      if (isNearOuter) {
        const angle = Math.atan2(mouseY, mouseX);
        setAddLayerButtonPos({
          x: Math.cos(angle) * (outerLayerDistance + 40),
          y: Math.sin(angle) * (outerLayerDistance + 40)
        });
      }
    }
  };

  const handleMouseUp = () => {
    if (draggingContact) {
      // Calculate which layer the contact should be in based on distance from center
      const pos = contactPositions[draggingContact];
      const distance = Math.sqrt(pos.x * pos.x + pos.y * pos.y);
      
      // Determine layer based on distance
      let newLayer;
      if (distance < 75) newLayer = 1;
      else if (distance < 175) newLayer = 2;
      else if (distance < 275) newLayer = 3;
      else if (distance < 375) newLayer = 4;
      else if (distance < 475) newLayer = Math.min(maxLayers, 5);
      else newLayer = Math.min(maxLayers, Math.ceil(distance / 100));
      
      // Update the contact's layer
      const contactToUpdate = contacts.find(c => c.id === draggingContact);
      if (contactToUpdate && contactToUpdate.layer !== newLayer) {
        // Update relationship based on layer
        const relationships = {
          1: 'Best Friend',
          2: 'Close Friend',
          3: 'Acquaintance',
          4: 'Distant',
          5: 'Very Distant'
        };
        contactToUpdate.layer = newLayer;
        contactToUpdate.relationship = relationships[newLayer] || `Layer ${newLayer}`;
      }
      
      // Snap to a position within the layer (not on the border)
      const targetDistance = newLayer * 100 - 30; // Offset from the ring border
      const angle = Math.atan2(pos.y, pos.x);
      
      setContactPositions(prev => ({
        ...prev,
        [draggingContact]: {
          x: Math.cos(angle) * targetDistance,
          y: Math.sin(angle) * targetDistance
        }
      }));
    }
    
    setIsPanning(false);
    setShowAddLayerButton(false);
    
    // Small delay to prevent click from firing after drag
    setTimeout(() => {
      setDraggingContact(null);
      setHasDragged(false);
    }, 50);
  };

  const startDraggingContact = (e, contactId) => {
    e.stopPropagation();
    setDraggingContact(contactId);
    setHasDragged(false);
  };

  const getContactPosition = (contact) => {
    return contactPositions[contact.id] || { x: 0, y: 0 };
  };

  const getContactSize = (layer) => {
    return 50; // Consistent size for all layers
  };

  // Calculate target layer while dragging
  const getTargetLayer = (contactId) => {
    if (!contactPositions[contactId]) return null;
    const pos = contactPositions[contactId];
    const distance = Math.sqrt(pos.x * pos.x + pos.y * pos.y);
    
    if (distance < 75) return 1;
    else if (distance < 175) return 2;
    else if (distance < 275) return 3;
    else if (distance < 375) return 4;
    else if (distance < 475) return Math.min(maxLayers, 5);
    else return Math.min(maxLayers, Math.ceil(distance / 100));
  };

  // Calculate max layer for rings
  const maxLayer = Math.max(...contacts.map(c => c.layer || 0), maxLayers);
  const layerColors = [
    { bg: 'rgba(134, 239, 172, 0.5)', border: 'rgba(34, 197, 94, 0.7)' }, // green - Best Friends
    { bg: 'rgba(147, 197, 253, 0.5)', border: 'rgba(59, 130, 246, 0.7)' }, // blue - Close Friends
    { bg: 'rgba(196, 181, 253, 0.5)', border: 'rgba(139, 92, 246, 0.7)' }, // purple - Acquaintances
    { bg: 'rgba(229, 231, 235, 0.5)', border: 'rgba(156, 163, 175, 0.7)' }, // gray - Distant
    { bg: 'rgba(252, 211, 77, 0.5)', border: 'rgba(245, 158, 11, 0.7)' }, // yellow - Very Distant
    { bg: 'rgba(248, 180, 180, 0.5)', border: 'rgba(239, 68, 68, 0.7)' }, // red - Layer 6
    { bg: 'rgba(191, 219, 254, 0.5)', border: 'rgba(96, 165, 250, 0.7)' }, // light blue - Layer 7
    { bg: 'rgba(233, 213, 255, 0.5)', border: 'rgba(168, 85, 247, 0.7)' }, // light purple - Layer 8
  ];
  
  // Highlight target layer while dragging
  const targetLayer = draggingContact ? getTargetLayer(draggingContact) : null;

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100"
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      style={{ cursor: isPanning ? 'grabbing' : draggingContact ? 'grabbing' : 'grab' }}
    >
      <div 
        className="absolute inset-0 flex items-center justify-center"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`
        }}
      >
        {/* Concentric rings - Target effect */}
        <svg className="absolute w-full h-full graph-background" style={{ pointerEvents: 'none' }}>
          <defs>
            {layerColors.map((color, idx) => (
              <radialGradient key={`gradient-${idx}`} id={`layer-gradient-${idx}`}>
                <stop offset="0%" stopColor={color.bg} stopOpacity="0.6" />
                <stop offset="100%" stopColor={color.bg} stopOpacity="0.4" />
              </radialGradient>
            ))}
          </defs>
          
          {/* Draw rings from outside to inside for proper layering */}
          {[...Array(maxLayer)].map((_, idx) => {
            const layer = maxLayer - idx;
            const radius = layer * 100;
            const colorIdx = layer - 1;
            const color = layerColors[colorIdx] || layerColors[layerColors.length - 1];
            const isTargetLayer = targetLayer === layer;
            
            return (
              <g key={layer}>
                <circle
                  cx="50%"
                  cy="50%"
                  r={radius}
                  fill={`url(#layer-gradient-${colorIdx})`}
                  stroke={color.border}
                  strokeWidth={isTargetLayer ? "4" : "2"}
                  opacity={isTargetLayer ? "1" : "0.8"}
                  className={isTargetLayer ? "transition-all duration-200" : ""}
                />
                {/* Inner boundary circle to show the area */}
                {layer > 1 && (
                  <circle
                    cx="50%"
                    cy="50%"
                    r={(layer - 1) * 100}
                    fill="none"
                    stroke={color.border}
                    strokeWidth="1"
                    opacity="0.3"
                    strokeDasharray="5,5"
                  />
                )}
              </g>
            );
          })}
          
          {/* Connection lines - only for contacts with assigned layers */}
          {contacts.map(contact => {
            if (!contact.layer || contact.layer === 0) return null; // No line for unconnected contacts
            const pos = getContactPosition(contact);
            return (
              <line
                key={contact.id}
                x1="50%"
                y1="50%"
                x2={`calc(50% + ${pos.x}px)`}
                y2={`calc(50% + ${pos.y}px)`}
                stroke="#94a3b8"
                strokeWidth="1.5"
                opacity="0.3"
              />
            );
          })}
        </svg>

        {/* Add New Layer Button - appears when hovering over outer edge */}
        {showAddLayerButton && (
          <div 
            className="absolute top-1/2 left-1/2"
            style={{
              transform: `translate(calc(-50% + ${addLayerButtonPos.x}px), calc(-50% + ${addLayerButtonPos.y}px))`
            }}
            onMouseEnter={() => setShowAddLayerButton(true)}
            onMouseLeave={(e) => {
              // Only hide if mouse is really leaving the area
              const rect = e.currentTarget.getBoundingClientRect();
              const buffer = 50;
              if (
                e.clientX < rect.left - buffer ||
                e.clientX > rect.right + buffer ||
                e.clientY < rect.top - buffer ||
                e.clientY > rect.bottom + buffer
              ) {
                setShowAddLayerButton(false);
              }
            }}
          >
            <button
              onMouseDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
                setShowLayerNameModal(true);
                setNewLayerName(`Layer ${maxLayers + 1}`);
              }}
              className="px-6 py-3 bg-indigo-500 text-white rounded-full shadow-xl hover:bg-indigo-600 hover:scale-110 transition-all flex items-center gap-2 whitespace-nowrap font-medium"
            >
              <Plus size={20} />
              Add New Layer
            </button>
          </div>
        )}

        <div className="relative">
          {/* User in center */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="relative">
              <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-indigo-500 shadow-xl bg-white">
                <img 
                  src={currentUser.photo || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop"} 
                  alt="You" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-sm font-semibold text-indigo-900">
                You
              </div>
            </div>
          </div>

          {/* Contacts */}
          {contacts.map(contact => {
            const pos = getContactPosition(contact);
            const size = getContactSize(contact.layer || 4);
            const currentTargetLayer = draggingContact === contact.id ? getTargetLayer(contact.id) : contact.layer;
            const isBeingDragged = draggingContact === contact.id;
            const isUnconnected = !contact.layer || contact.layer === 0;
            const hasImageError = imageErrors[contact.id];
            
            return (
              <div
                key={contact.id}
                className={`absolute top-1/2 left-1/2 cursor-move hover:scale-110 ${isBeingDragged ? 'scale-110 z-50' : 'transition-transform'}`}
                style={{
                  transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))`,
                  pointerEvents: 'auto'
                }}
                onMouseDown={(e) => startDraggingContact(e, contact.id)}
                onClick={(e) => {
                  e.stopPropagation();
                  // Small delay to check if this was a drag or a click
                  setTimeout(() => {
                    if (!hasDragged) {
                      onContactClick(contact);
                    }
                  }, 10);
                }}
                onMouseEnter={() => setHoveredContact(contact.id)}
                onMouseLeave={() => setHoveredContact(null)}
              >
                <div className="relative">
                  <div 
                    className={`rounded-full overflow-hidden shadow-lg bg-white transition-all flex items-center justify-center ${
                      isUnconnected 
                        ? 'border-3 border-dashed border-gray-400 ring-2 ring-gray-200 opacity-70' 
                        : currentTargetLayer === 1 ? 'border-3 border-green-400 ring-2 ring-green-200' :
                          currentTargetLayer === 2 ? 'border-3 border-blue-400 ring-2 ring-blue-200' :
                          currentTargetLayer === 3 ? 'border-3 border-purple-400 ring-2 ring-purple-200' :
                          'border-3 border-gray-400 ring-2 ring-gray-200'
                    } ${isBeingDragged ? 'ring-4 shadow-2xl' : ''}`}
                    style={{ width: size, height: size }}
                  >
                    {contact.photo && !hasImageError ? (
                      <img 
                        src={contact.photo} 
                        alt={contact.name}
                        className="w-full h-full object-cover pointer-events-none"
                        draggable="false"
                        onError={() => setImageErrors(prev => ({ ...prev, [contact.id]: true }))}
                      />
                    ) : (
                      <User size={size * 0.5} className="text-gray-400" />
                    )}
                  </div>
                  
                  {/* Always visible name label below avatar */}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 text-xs font-medium text-gray-700 whitespace-nowrap bg-white/90 px-2 py-1 rounded shadow-sm pointer-events-none">
                    {contact.name}
                  </div>
                  
                  {/* Hover tooltip with additional info */}
                  {(hoveredContact === contact.id || isBeingDragged) && (
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-3 py-1 rounded-lg text-sm whitespace-nowrap z-10 pointer-events-none">
                      {contact.company ? `${contact.name} - ${contact.company}` : contact.name}
                      {isBeingDragged && (
                        <span className="ml-2 text-yellow-300">
                          {isUnconnected && currentTargetLayer > 0 ? `→ Layer ${currentTargetLayer}` : 
                           !isUnconnected && currentTargetLayer !== contact.layer ? `→ Layer ${currentTargetLayer}` : ''}
                        </span>
                      )}
                      {isUnconnected && !isBeingDragged && (
                        <span className="ml-2 text-orange-300">
                          (Unconnected)
                        </span>
                      )}
                      <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45 -translate-y-1"></div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Zoom controls */}
      <div className="absolute bottom-6 right-6 flex flex-col gap-2 bg-white rounded-lg shadow-lg p-2">
        <button 
          onClick={() => setZoom(Math.min(2, zoom + 0.2))}
          className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors"
          title="Zoom in"
        >
          <Plus size={20} />
        </button>
        <div className="text-xs text-center font-medium">{Math.round(zoom * 100)}%</div>
        <button 
          onClick={() => setZoom(Math.max(0.5, zoom - 0.2))}
          className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors"
          title="Zoom out"
        >
          <span className="text-xl">−</span>
        </button>
        <div className="border-t border-gray-200 my-1"></div>
        <button 
          onClick={() => {
            if (containerRef.current) {
              const maxLayer = Math.max(...contacts.map(c => c.layer || 0), maxLayers);
              const maxRadius = maxLayer * 100 + 150;
              const containerWidth = containerRef.current.clientWidth;
              const containerHeight = containerRef.current.clientHeight;
              
              const zoomX = containerWidth / (maxRadius * 2.5);
              const zoomY = containerHeight / (maxRadius * 2.5);
              const autoZoom = Math.min(zoomX, zoomY, 1);
              
              setZoom(autoZoom);
              setPan({ x: 0, y: 0 });
            }
          }}
          className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors"
          title="Fit to screen"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"></path>
          </svg>
        </button>
      </div>

      {/* Legend */}
      <div className="absolute top-6 left-6 bg-white/95 backdrop-blur rounded-xl shadow-xl p-4 border border-gray-200 max-h-[80vh] overflow-y-auto">
        <h3 className="font-semibold text-sm mb-3 text-gray-800">Relationship Layers</h3>
        <div className="space-y-2 text-xs">
          {[...Array(maxLayers)].map((_, idx) => {
            const layerNum = idx + 1;
            const colorIdx = Math.min(layerNum - 1, layerColors.length - 1);
            const color = layerColors[colorIdx];
            const layerName = layerNames[layerNum] || `Layer ${layerNum}`;
            
            return (
              <div key={layerNum} className="flex items-center gap-3">
                <div 
                  className="w-5 h-5 rounded-full border-2 flex-shrink-0"
                  style={{ 
                    backgroundColor: color.bg,
                    borderColor: color.border
                  }}
                ></div>
                <span className="font-medium">Layer {layerNum}: {layerName}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-3 pt-3 border-t border-gray-200 text-xs text-gray-600">
          💡 Drag contacts to reposition them
        </div>
        <div className="mt-2 text-xs text-gray-600">
          🎯 Hover over outer edge to add new layer
        </div>
      </div>
      
      {/* Layer Name Modal */}
      {showLayerNameModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Name Your New Layer</h2>
            <p className="text-sm text-gray-600 mb-4">
              Layer {maxLayers + 1} will be added to your network
            </p>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Layer Name
              </label>
              <input
                type="text"
                value={newLayerName}
                onChange={(e) => setNewLayerName(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    const newLayerNum = maxLayers + 1;
                    onLayerNamesUpdate({ ...layerNames, [newLayerNum]: newLayerName });
                    setMaxLayers(prev => prev + 1);
                    setShowLayerNameModal(false);
                    setShowAddLayerButton(false);
                  }
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg"
                placeholder={`Layer ${maxLayers + 1}`}
                autoFocus
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowLayerNameModal(false);
                  setShowAddLayerButton(false);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const newLayerNum = maxLayers + 1;
                  onLayerNamesUpdate({ ...layerNames, [newLayerNum]: newLayerName });
                  setMaxLayers(prev => prev + 1);
                  setShowLayerNameModal(false);
                  setShowAddLayerButton(false);
                }}
                className="flex-1 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors"
              >
                Create Layer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ContactDetailModal = ({ contact, onClose, onUpdate }) => {
  const [activeTab, setActiveTab] = useState('notes');
  const [notes, setNotes] = useState(contact.notes || []);
  const [todos, setTodos] = useState(contact.todos || []);
  const [newNote, setNewNote] = useState('');
  const [newTodo, setNewTodo] = useState('');
  const [noteDate, setNoteDate] = useState(new Date().toISOString().split('T')[0]);

  const addNote = () => {
    if (newNote.trim()) {
      const note = {
        id: Date.now(),
        date: noteDate,
        content: newNote,
        tags: []
      };
      setNotes([note, ...notes]);
      setNewNote('');
      onUpdate({ ...contact, notes: [note, ...notes] });
    }
  };

  const deleteNote = (noteId) => {
    const updatedNotes = notes.filter(n => n.id !== noteId);
    setNotes(updatedNotes);
    onUpdate({ ...contact, notes: updatedNotes });
  };

  const addTodo = () => {
    if (newTodo.trim()) {
      const todo = {
        id: Date.now(),
        text: newTodo,
        completed: false,
        dueDate: null
      };
      setTodos([...todos, todo]);
      setNewTodo('');
      onUpdate({ ...contact, todos: [...todos, todo] });
    }
  };

  const toggleTodo = (todoId) => {
    const updatedTodos = todos.map(t => 
      t.id === todoId ? { ...t, completed: !t.completed } : t
    );
    setTodos(updatedTodos);
    onUpdate({ ...contact, todos: updatedTodos });
  };

  const deleteTodo = (todoId) => {
    const updatedTodos = todos.filter(t => t.id !== todoId);
    setTodos(updatedTodos);
    onUpdate({ ...contact, todos: updatedTodos });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-end">
      <div className="bg-white h-full w-full max-w-2xl shadow-2xl flex flex-col animate-slide-in">
        {/* Fixed Header */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white p-6">
          <button 
            onClick={onClose}
            className="mb-4 flex items-center gap-2 hover:bg-white/20 rounded-lg px-3 py-2 transition-colors"
          >
            <ArrowLeft size={20} />
            <span>Back to Network</span>
          </button>
          
          <div className="flex items-start gap-6">
            <img 
              src={contact.photo} 
              alt={contact.name}
              className="w-24 h-24 rounded-full border-4 border-white shadow-lg"
            />
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-2">{contact.name}</h2>
              <div className="flex items-center gap-2 mb-3">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  contact.relationship === 'Best Friend' ? 'bg-green-400' :
                  contact.relationship === 'Close Friend' ? 'bg-blue-400' :
                  'bg-purple-400'
                }`}>
                  {contact.relationship}
                </span>
                <span className="text-sm opacity-90">
                  Last contact: {new Date(contact.lastContact).toLocaleDateString()}
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-3 text-sm">
                {contact.email && (
                  <div className="flex items-center gap-2">
                    <Mail size={16} />
                    <a href={`mailto:${contact.email}`} className="hover:underline">{contact.email}</a>
                  </div>
                )}
                {contact.phone && (
                  <div className="flex items-center gap-2">
                    <Phone size={16} />
                    <span>{contact.phone}</span>
                  </div>
                )}
                {contact.company && (
                  <div className="flex items-center gap-2">
                    <Briefcase size={16} />
                    <span>{contact.position} at {contact.company}</span>
                  </div>
                )}
                {contact.linkedin && (
                  <div className="flex items-center gap-2">
                    <Linkedin size={16} />
                    <a href={`https://${contact.linkedin}`} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      LinkedIn
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 bg-white px-6">
          <div className="flex gap-6">
            <button
              onClick={() => setActiveTab('notes')}
              className={`py-4 px-2 font-medium transition-colors border-b-2 ${
                activeTab === 'notes' 
                  ? 'border-indigo-500 text-indigo-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Notes ({notes.length})
            </button>
            <button
              onClick={() => setActiveTab('todos')}
              className={`py-4 px-2 font-medium transition-colors border-b-2 ${
                activeTab === 'todos' 
                  ? 'border-indigo-500 text-indigo-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              To-dos ({todos.filter(t => !t.completed).length})
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
          {activeTab === 'notes' ? (
            <div className="space-y-4">
              {/* Add Note */}
              <div className="bg-white rounded-lg shadow-sm p-4">
                <div className="flex items-start gap-3 mb-3">
                  <input
                    type="date"
                    value={noteDate}
                    onChange={(e) => setNoteDate(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <textarea
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Add a new note about this conversation..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  rows="3"
                />
                <button
                  onClick={addNote}
                  className="mt-3 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors flex items-center gap-2"
                >
                  <Plus size={16} />
                  Add Note
                </button>
              </div>

              {/* Notes List */}
              <div className="space-y-3">
                {notes.map(note => (
                  <div key={note.id} className="bg-white rounded-lg shadow-sm p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-gray-400" />
                        <span className="text-sm font-medium text-gray-600">
                          {new Date(note.date).toLocaleDateString()}
                        </span>
                      </div>
                      <button
                        onClick={() => deleteNote(note.id)}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <p className="text-gray-800">{note.content}</p>
                    {note.tags && note.tags.length > 0 && (
                      <div className="flex gap-2 mt-2">
                        {note.tags.map(tag => (
                          <span key={tag} className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {notes.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <Edit2 size={48} className="mx-auto mb-3 opacity-30" />
                    <p>No notes yet. Add your first note above!</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Add Todo */}
              <div className="bg-white rounded-lg shadow-sm p-4">
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={newTodo}
                    onChange={(e) => setNewTodo(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addTodo()}
                    placeholder="Add a new to-do..."
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                  <button
                    onClick={addTodo}
                    className="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors flex items-center gap-2"
                  >
                    <Plus size={16} />
                    Add
                  </button>
                </div>
              </div>

              {/* Todos List */}
              <div className="space-y-2">
                {todos.map(todo => (
                  <div key={todo.id} className="bg-white rounded-lg shadow-sm p-4 flex items-center gap-3">
                    <button
                      onClick={() => toggleTodo(todo.id)}
                      className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
                        todo.completed 
                          ? 'bg-indigo-500 border-indigo-500' 
                          : 'border-gray-300 hover:border-indigo-500'
                      }`}
                    >
                      {todo.completed && <Check size={16} className="text-white" />}
                    </button>
                    <span className={`flex-1 ${todo.completed ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                      {todo.text}
                    </span>
                    {todo.dueDate && (
                      <span className="text-xs text-gray-500">
                        Due: {new Date(todo.dueDate).toLocaleDateString()}
                      </span>
                    )}
                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
                {todos.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <Check size={48} className="mx-auto mb-3 opacity-30" />
                    <p>No to-dos yet. Add your first task above!</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ChatInterface = ({ contacts }) => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I can help you search through your network. Try asking me questions like "Who works in tech?" or "When did I last talk to Sarah?"' }
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages([...messages, userMessage]);

    // Simple AI simulation
    setTimeout(() => {
      const response = generateResponse(input, contacts);
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    }, 500);

    setInput('');
  };

  const generateResponse = (query, contacts) => {
    const lowerQuery = query.toLowerCase();
    
    // Search for company mentions
    if (lowerQuery.includes('works') || lowerQuery.includes('company')) {
      const matches = contacts.filter(c => 
        c.company && (
          lowerQuery.includes(c.company.toLowerCase()) ||
          lowerQuery.includes('tech') && c.company.toLowerCase().includes('tech') ||
          lowerQuery.includes('startup') && c.company.toLowerCase().includes('startup')
        )
      );
      if (matches.length > 0) {
        return `I found ${matches.length} contact(s):\n\n` + 
          matches.map(c => `• ${c.name} - ${c.position} at ${c.company}`).join('\n');
      }
    }

    // Search for names
    const nameMatch = contacts.find(c => lowerQuery.includes(c.name.toLowerCase()));
    if (nameMatch && (lowerQuery.includes('when') || lowerQuery.includes('last'))) {
      return `You last contacted ${nameMatch.name} on ${new Date(nameMatch.lastContact).toLocaleDateString()}. They work as ${nameMatch.position} at ${nameMatch.company}.`;
    }

    // Search in notes
    if (lowerQuery.includes('discuss') || lowerQuery.includes('talk about') || lowerQuery.includes('mentioned')) {
      const matchedContacts = contacts.filter(c => 
        c.notes && c.notes.some(note => 
          note.content.toLowerCase().includes(lowerQuery.split('about')[1]?.trim() || '')
        )
      );
      if (matchedContacts.length > 0) {
        return `Found conversations about this topic with:\n\n` +
          matchedContacts.map(c => `• ${c.name}`).join('\n');
      }
    }

    // Relationship search
    if (lowerQuery.includes('best friend') || lowerQuery.includes('close friend')) {
      const relationship = lowerQuery.includes('best') ? 'Best Friend' : 'Close Friend';
      const matches = contacts.filter(c => c.relationship === relationship);
      return `Your ${relationship.toLowerCase()}s:\n\n` +
        matches.map(c => `• ${c.name} (${c.company})`).join('\n');
    }

    return `I searched through your network for "${query}". Could you try rephrasing your question? For example:\n\n• "Who works at Tech Corp?"\n• "When did I last talk to Sarah?"\n• "Show me my best friends"\n• "Who did I discuss marketing with?"`;
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-2xl rounded-2xl px-6 py-3 ${
              msg.role === 'user' 
                ? 'bg-indigo-500 text-white' 
                : 'bg-white text-gray-800 shadow-sm'
            }`}>
              <p className="whitespace-pre-line">{msg.content}</p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 bg-white p-6">
        <div className="flex gap-3 max-w-4xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about your network... e.g., 'Who did I talk to about marketing?'"
            className="flex-1 px-6 py-4 border border-gray-300 rounded-full focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg"
          />
          <button
            onClick={handleSend}
            className="px-8 py-4 bg-indigo-500 text-white rounded-full hover:bg-indigo-600 transition-colors font-medium"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default function NetworkRetentionApp() {
  const [activeTab, setActiveTab] = useState('network');
  const [selectedContact, setSelectedContact] = useState(null);
  const [contacts, setContacts] = useState(sampleContacts);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewContactModal, setShowNewContactModal] = useState(false);
  const [layerNames, setLayerNames] = useState({
    1: 'Best Friends',
    2: 'Close Friends',
    3: 'Acquaintances',
    4: 'Distant'
  });
  const [newContactData, setNewContactData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    position: '',
    photo: ''
  });

  const currentUser = {
    name: "You",
    photo: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop"
  };

  const handleContactUpdate = (updatedContact) => {
    setContacts(contacts.map(c => c.id === updatedContact.id ? updatedContact : c));
    setSelectedContact(updatedContact);
  };

  const handleCreateContact = () => {
    if (!newContactData.name.trim()) {
      alert('Please enter a name for the contact');
      return;
    }

    const newContact = {
      id: Date.now(),
      name: newContactData.name,
      photo: newContactData.photo || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
      email: newContactData.email,
      phone: newContactData.phone,
      company: newContactData.company,
      position: newContactData.position,
      relationship: 'Unassigned',
      layer: 0, // Unconnected
      angle: Math.random() * 360,
      lastContact: new Date().toISOString().split('T')[0],
      notes: [],
      todos: []
    };

    setContacts([...contacts, newContact]);
    setShowNewContactModal(false);
    setNewContactData({
      name: '',
      email: '',
      phone: '',
      company: '',
      position: '',
      photo: ''
    });
  };

  const filteredContacts = contacts.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.company?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center">
              <Users size={24} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Network Keeper</h1>
          </div>
          
          {activeTab === 'network' && (
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search contacts..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent w-64"
                />
              </div>
              <button className="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors flex items-center gap-2"
                onClick={() => setShowNewContactModal(true)}
              >
                <Plus size={20} />
                Add Contact
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Tabs */}
      <div className="border-b border-gray-200 bg-white px-6">
        <div className="flex gap-8">
          <button
            onClick={() => setActiveTab('network')}
            className={`py-4 px-2 font-medium transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'network' 
                ? 'border-indigo-500 text-indigo-600' 
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Users size={20} />
            Network Graph
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`py-4 px-2 font-medium transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'chat' 
                ? 'border-indigo-500 text-indigo-600' 
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <MessageCircle size={20} />
            AI Assistant
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'network' ? (
          <NetworkGraph 
            contacts={filteredContacts} 
            onContactClick={setSelectedContact}
            currentUser={currentUser}
            layerNames={layerNames}
            onLayerNamesUpdate={setLayerNames}
          />
        ) : (
          <ChatInterface contacts={contacts} />
        )}
      </div>

      {/* Contact Detail Modal */}
      {selectedContact && (
        <ContactDetailModal 
          contact={selectedContact} 
          onClose={() => setSelectedContact(null)}
          onUpdate={handleContactUpdate}
        />
      )}

      {/* New Contact Modal */}
      {showNewContactModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Add New Contact</h2>
              <button
                onClick={() => setShowNewContactModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  value={newContactData.name}
                  onChange={(e) => setNewContactData({ ...newContactData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={newContactData.email}
                  onChange={(e) => setNewContactData({ ...newContactData, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="john@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  value={newContactData.phone}
                  onChange={(e) => setNewContactData({ ...newContactData, phone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="+1 234 567 8900"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Company
                </label>
                <input
                  type="text"
                  value={newContactData.company}
                  onChange={(e) => setNewContactData({ ...newContactData, company: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Acme Inc"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Position
                </label>
                <input
                  type="text"
                  value={newContactData.position}
                  onChange={(e) => setNewContactData({ ...newContactData, position: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Software Engineer"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Photo URL (optional)
                </label>
                <input
                  type="text"
                  value={newContactData.photo}
                  onChange={(e) => setNewContactData({ ...newContactData, photo: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="https://example.com/photo.jpg"
                />
              </div>
            </div>

            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                <strong>💡 Note:</strong> This contact will appear unconnected on the graph. Drag it to a layer to establish the relationship strength.
              </p>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowNewContactModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateContact}
                className="flex-1 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors"
              >
                Create Contact
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
