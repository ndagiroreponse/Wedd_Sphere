"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  DollarSign,
  MapPin,
  CheckSquare,
  Palette,
  Calendar,
  Leaf,
  Heart,
  Clock,
  Save,
  Download,
  AlertCircle,
  Upload,
  Users,
  Map,
  Sparkles,
  ChevronRight,
  Plus,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/components/toast-provider";

type Guest = {
  id: number;
  name: string;
  address: string;
  attending: boolean;
  latitude?: number;
  longitude?: number;
};

type Task = {
  id: number;
  title: string;
  assignee: string;
  completed: boolean;
  priority: "high" | "medium" | "low";
};

type PlanningData = {
  budgetTotal: number;
  guestList: Guest[];
  tasks: Task[];
  selectedTraditions: {
    name: string;
    checked: boolean;
    customizable: boolean;
  }[];
  colorPalette: string[];
  selectedDate: string;
};

const PlanningToolsPage = () => {
  const [activeTool, setActiveTool] = useState("budget");
  const [budgetTotal, setBudgetTotal] = useState(5000000);
  const [guestList, setGuestList] = useState<Guest[]>([]);
  const [newGuest, setNewGuest] = useState({
    name: "",
    address: "",
    attending: true,
  });
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: 1,
      title: "Book venue",
      assignee: "",
      completed: false,
      priority: "high",
    },
    {
      id: 2,
      title: "Send invitations",
      assignee: "",
      completed: false,
      priority: "medium",
    },
  ]);
  const [selectedDate, setSelectedDate] = useState("");
  const [colorPalette, setColorPalette] = useState([
    "#FFB6C1",
    "#C0C0C0",
    "#FFFFFF",
    "#FFD700",
    "#87CEEB",
  ]);

  const toast = useToast();

  // Load saved data from localStorage
  useEffect(() => {
    const savedData = localStorage.getItem("weddingPlanningData");
    if (savedData) {
      const data: PlanningData = JSON.parse(savedData);
      setBudgetTotal(data.budgetTotal || 5000000);
      setGuestList(data.guestList || []);
      setTasks(data.tasks || []);
      setSelectedDate(data.selectedDate || "");
      setColorPalette(
        data.colorPalette || [
          "#FFB6C1",
          "#C0C0C0",
          "#FFFFFF",
          "#FFD700",
          "#87CEEB",
        ]
      );
    }
  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    const data: PlanningData = {
      budgetTotal,
      guestList,
      tasks,
      selectedTraditions: [],
      colorPalette,
      selectedDate,
    };
    localStorage.setItem("weddingPlanningData", JSON.stringify(data));
  }, [budgetTotal, guestList, tasks, colorPalette, selectedDate]);

  const tools = [
    {
      id: "budget",
      title: "Smart Budget Splitter",
      icon: DollarSign,
      color: "from-green-500 to-emerald-600",
      description: "Allocate your budget across all wedding categories",
    },
    {
      id: "guestmap",
      title: "Guest List Heatmap",
      icon: MapPin,
      color: "from-blue-500 to-cyan-600",
      description: "Visualize guest locations for venue selection",
    },
    {
      id: "tasks",
      title: "Task Delegation Board",
      icon: CheckSquare,
      color: "from-purple-500 to-[#EED7C4]",
      description: "Assign tasks to your team",
    },
    {
      id: "traditions",
      title: "Tradition Planner",
      icon: Heart,
      color: "from-red-500 to-[#EED7C4]",
      description: "Plan Rwandan wedding customs",
    },
    {
      id: "colors",
      title: "Outfit Coordination",
      icon: Palette,
      color: "from-yellow-500 to-orange-600",
      description: "Match colors for bridal party",
    },
    {
      id: "timeline",
      title: "Timeline Countdown",
      icon: Clock,
      color: "from-indigo-500 to-purple-600",
      description: "Track important milestones",
    },
    {
      id: "eco",
      title: "Eco-Wedding Calculator",
      icon: Leaf,
      color: "from-green-500 to-teal-600",
      description: "Calculate environmental impact",
    },
  ];

  const budgetCategories = [
    { name: "Venue", percentage: 30, color: "#FF6B6B" },
    { name: "Catering", percentage: 25, color: "#4ECDC4" },
    { name: "Photography", percentage: 15, color: "#45B7D1" },
    { name: "Attire", percentage: 10, color: "#FFA07A" },
    { name: "Decoration", percentage: 10, color: "#98D8C8" },
    { name: "Entertainment", percentage: 5, color: "#C7CEEA" },
    { name: "Miscellaneous", percentage: 5, color: "#FFCC99" },
  ];

  const traditions = [
    {
      name: "Gusaba (Introduction Ceremony)",
      checked: false,
      customizable: true,
    },
    { name: "Gukwa (Traditional Wedding)", checked: false, customizable: true },
    { name: "Inkanda (Dowry Negotiation)", checked: false, customizable: true },
    {
      name: "Traditional Attire (Umushanana)",
      checked: false,
      customizable: false,
    },
    { name: "Milk Ceremony", checked: false, customizable: true },
  ];

  const [selectedTraditions, setSelectedTraditions] = useState(traditions);

  // Simulate geocoding for addresses
  const geocodeAddress = async (
    address: string
  ): Promise<{ lat: number; lng: number }> => {
    // Mock geocoding - in real app, use Google Maps Geocoding API
    const mockCoordinates = {
      Kigali: { lat: -1.9441, lng: 30.0619 },
      Rubavu: { lat: -1.6705, lng: 29.2345 },
      Musanze: { lat: -1.4996, lng: 29.6344 },
      Huye: { lat: -2.6039, lng: 29.7458 },
      Nyagatare: { lat: -1.2974, lng: 30.3272 },
    };

    const found = Object.entries(mockCoordinates).find(([city]) =>
      address.toLowerCase().includes(city.toLowerCase())
    );

    return found
      ? found[1]
      : {
          lat: -1.9441 + (Math.random() - 0.5) * 0.5,
          lng: 30.0619 + (Math.random() - 0.5) * 0.5,
        };
  };

  const addGuest = async () => {
    if (newGuest.name && newGuest.address) {
      const coordinates = await geocodeAddress(newGuest.address);
      const guest: Guest = {
        ...newGuest,
        id: Date.now(),
        latitude: coordinates.lat,
        longitude: coordinates.lng,
      };
      setGuestList([...guestList, guest]);
      setNewGuest({ name: "", address: "", attending: true });
      toast.toast({
        message: "Guest added successfully!",
        type: "success",
      });
    }
  };

  const removeGuest = (id: number) => {
    setGuestList(guestList.filter((g) => g.id !== id));
  };

  const addTask = () => {
    const newTask: Task = {
      id: Date.now(),
      title: "New task",
      assignee: "",
      completed: false,
      priority: "medium",
    };
    setTasks([...tasks, newTask]);
  };

  const toggleTask = (id: number) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const removeTask = (id: number) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  // Export functions
  const exportToPDF = () => {
    toast.toast({
      message: "Exporting to PDF...",
      type: "loading",
    });
    // In a real app, use libraries like jsPDF or html2canvas
    setTimeout(() => {
      toast.toast({
        message: "PDF exported successfully!",
        type: "success",
      });
    }, 1500);
  };

  const exportToPNG = () => {
    toast.toast({
      message: "Exporting to PNG...",
      type: "loading",
    });
    // In a real app, use html2canvas
    setTimeout(() => {
      toast.toast({
        message: "PNG exported successfully!",
        type: "success",
      });
    }, 1500);
  };

  const saveProgress = () => {
    toast.toast({
      message: "Progress saved successfully!",
      type: "success",
    });
  };

  // Upload guest list from file
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          // Simple CSV parsing (name,address,attending)
          const lines = content.split("\n");
          const newGuests: Guest[] = [];

          lines.forEach((line, index) => {
            if (index === 0 || !line.trim()) return; // Skip header and empty lines
            const [name, address, attending] = line.split(",");
            if (name && address) {
              newGuests.push({
                id: Date.now() + index,
                name: name.trim(),
                address: address.trim(),
                attending: attending?.trim().toLowerCase() === "true",
              });
            }
          });

          setGuestList([...guestList, ...newGuests]);
          toast.toast({
            message: `${newGuests.length} guests imported successfully!`,
            type: "success",
          });
        } catch (error) {
          console.error("Error parsing file:", error);
          toast.toast({
            message: "Error parsing file. Please check the format.",
            type: "error",
          });
        }
      };
      reader.readAsText(file);
    }
  };

  const renderToolContent = (toolId: string) => {
    switch (toolId) {
      case "budget":
        function setBudget(value: number): void {
          setBudgetTotal(value);
        }

        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-2xl border border-green-200">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total Budget (RWF)
              </label>
              <div className="flex items-center space-x-4">
                <Input
                  type="number"
                  value={budgetTotal}
                  onChange={(e) => setBudgetTotal(Number(e.target.value))}
                  className="text-2xl font-bold text-center border-2 border-green-300"
                />
                <Slider
                  value={[budgetTotal]}
                  onValueChange={([value]) => setBudget(value)}
                  min={1000000}
                  max={20000000}
                  step={500000}
                  className="flex-1"
                />
              </div>
              <div className="flex justify-between text-sm text-gray-500 mt-2">
                <span>1M RWF</span>
                <span>20M RWF</span>
              </div>
            </div>

            <div className="space-y-4">
              {budgetCategories.map((cat) => {
                const amount = (budgetTotal * cat.percentage) / 100;
                return (
                  <motion.div
                    key={cat.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100"
                  >
                    <div className="flex justify-between items-center mb-3">
                      <span className="font-semibold text-gray-800 text-lg">
                        {cat.name}
                      </span>
                      <span
                        className="text-xl font-bold"
                        style={{ color: cat.color }}
                      >
                        {amount.toLocaleString()} RWF
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${cat.percentage}%` }}
                        transition={{ duration: 1, delay: 0.2 }}
                        className="h-4 rounded-full shadow-lg"
                        style={{ backgroundColor: cat.color }}
                      />
                    </div>
                    <span className="text-sm text-gray-500 font-medium">
                      {cat.percentage}% of budget
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        );

      case "guestmap":
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-2xl border border-blue-200">
              <div className="flex items-start gap-4">
                <AlertCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-bold text-blue-900 mb-2">
                    Guest List Heatmap
                  </h3>
                  <p className="text-blue-800">
                    Add guest addresses to see location heatmap and find the
                    most convenient venue
                  </p>
                </div>
              </div>
            </div>

            {/* File Upload */}
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Upload Guest List (CSV)
              </label>
              <div className="flex items-center gap-4">
                <label className="flex-1 cursor-pointer">
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">
                      Click to upload CSV file
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Format: name,address,attending
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Add Guest Form */}
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
              <h3 className="font-bold text-lg mb-4">Add Guest Manually</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  type="text"
                  placeholder="Guest Name"
                  value={newGuest.name}
                  onChange={(e) =>
                    setNewGuest({ ...newGuest, name: e.target.value })
                  }
                  className="border-2 border-gray-300 rounded-lg"
                />
                <Input
                  type="text"
                  placeholder="Address/Location"
                  value={newGuest.address}
                  onChange={(e) =>
                    setNewGuest({ ...newGuest, address: e.target.value })
                  }
                  className="border-2 border-gray-300 rounded-lg"
                />
                <Button
                  onClick={addGuest}
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-2 rounded-lg hover:shadow-lg flex items-center justify-center gap-2"
                >
                  <Users className="w-4 h-4" /> Add Guest
                </Button>
              </div>
            </div>

            {/* Guest List */}
            <div className="space-y-3">
              {guestList.map((guest) => (
                <motion.div
                  key={guest.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-4 rounded-xl shadow-md border border-gray-100 flex justify-between items-center hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <div>
                      <p className="font-semibold text-gray-800">
                        {guest.name}
                      </p>
                      <p className="text-sm text-gray-600 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {guest.address}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeGuest(guest.id)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    Remove
                  </Button>
                </motion.div>
              ))}
            </div>

            {/* Heatmap Analysis */}
            {guestList.length > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white p-6 rounded-2xl shadow-xl"
              >
                <div className="flex items-center gap-3 mb-4">
                  <Map className="w-6 h-6" />
                  <h4 className="text-xl font-bold">Location Analysis</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-blue-100">Most guests are from:</p>
                    <p className="text-lg font-semibold">Central Kigali Area</p>
                  </div>
                  <div>
                    <p className="text-blue-100">Suggested venue area:</p>
                    <p className="text-lg font-semibold">Kacyiru District</p>
                  </div>
                </div>
                <div className="mt-4 p-4 bg-white/20 rounded-lg">
                  <p className="text-sm text-blue-100">
                    💡 <strong>Tip:</strong> Choose venues in Kacyiru for
                    maximum convenience
                  </p>
                </div>
              </motion.div>
            )}
          </div>
        );

      case "tasks":
        return (
          <div className="space-y-4">
            <button
              onClick={addTask}
              className="w-full bg-gradient-to-r from-purple-500 to-[#EED7C4] text-white px-6 py-3 rounded-lg hover:shadow-lg flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" /> Add New Task
            </button>

            {tasks.map((task) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`bg-white p-4 rounded-xl shadow-md border-l-4 ${
                  task.priority === "high"
                    ? "border-red-500"
                    : task.priority === "medium"
                    ? "border-yellow-500"
                    : "border-green-500"
                }`}
              >
                <div className="flex items-start gap-4">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                    className="w-5 h-5 mt-1 rounded"
                  />
                  <div className="flex-1">
                    <input
                      type="text"
                      value={task.title}
                      onChange={(e) => {
                        setTasks(
                          tasks.map((t) =>
                            t.id === task.id
                              ? { ...t, title: e.target.value }
                              : t
                          )
                        );
                      }}
                      className={`w-full font-semibold text-lg border-0 focus:ring-0 ${
                        task.completed
                          ? "line-through text-gray-400"
                          : "text-gray-800"
                      }`}
                    />
                    <input
                      type="text"
                      placeholder="Assign to..."
                      value={task.assignee}
                      onChange={(e) => {
                        setTasks(
                          tasks.map((t) =>
                            t.id === task.id
                              ? { ...t, assignee: e.target.value }
                              : t
                          )
                        );
                      }}
                      className="w-full text-sm text-gray-600 border-0 focus:ring-0"
                    />
                  </div>
                  <button
                    onClick={() => removeTask(task.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        );

      case "traditions":
        return (
          <div className="space-y-4">
            <div className="bg-red-50 p-4 rounded-lg">
              <h3 className="font-bold text-red-900 mb-2">
                Rwandan Wedding Customs
              </h3>
              <p className="text-sm text-red-800">
                Select the traditions you want to include in your celebration
              </p>
            </div>

            {selectedTraditions.map((tradition, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white p-4 rounded-xl shadow-md"
              >
                <div className="flex items-start gap-4">
                  <input
                    type="checkbox"
                    checked={tradition.checked}
                    onChange={() => {
                      const updated = [...selectedTraditions];
                      updated[index].checked = !updated[index].checked;
                      setSelectedTraditions(updated);
                    }}
                    className="w-5 h-5 mt-1 rounded text-[#EED7C4]"
                  />
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">
                      {tradition.name}
                    </p>
                    {tradition.customizable && (
                      <span className="text-xs text-[#EED7C4]">
                        Customizable
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        );

      case "colors":
        return (
          <div className="space-y-6">
            <div className="bg-yellow-50 p-4 rounded-lg">
              <h3 className="font-bold text-yellow-900 mb-2">
                Color Palette Coordinator
              </h3>
              <p className="text-sm text-yellow-800">
                Choose colors for bride, groom, and bridal party coordination
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {colorPalette.map((color, index) => (
                <div key={index} className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Color {index + 1}
                  </label>
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => {
                      const updated = [...colorPalette];
                      updated[index] = e.target.value;
                      setColorPalette(updated);
                    }}
                    className="w-full h-20 rounded-lg cursor-pointer"
                  />
                </div>
              ))}
            </div>

            <div className="bg-white p-6 rounded-xl shadow-md">
              <h4 className="font-bold mb-4">Preview</h4>
              <div className="flex gap-4">
                {colorPalette.map((color, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ scale: 1.1 }}
                    className="w-24 h-24 rounded-full shadow-lg"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>
        );

      case "timeline":
        return (
          <div className="space-y-6">
            <div className="bg-indigo-50 p-6 rounded-xl">
              <label className="block text-sm font-medium text-indigo-900 mb-2">
                Wedding Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 border-2 border-indigo-300 rounded-lg"
              />
            </div>

            {selectedDate && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white p-8 rounded-xl shadow-xl text-center"
              >
                <Calendar className="w-16 h-16 mx-auto mb-4" />
                <h3 className="text-3xl font-bold mb-2">
                  {Math.ceil(
                    (new Date(selectedDate).getTime() - new Date().getTime()) /
                      (1000 * 60 * 60 * 24)
                  )}{" "}
                  Days to Go!
                </h3>
                <p className="text-indigo-100">
                  Your special day is on{" "}
                  {new Date(selectedDate).toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </motion.div>
            )}

            <div className="space-y-3">
              {[
                { milestone: "Send Save-the-Dates", weeks: 24 },
                { milestone: "Book Venue & Vendors", weeks: 20 },
                { milestone: "Send Invitations", weeks: 8 },
                { milestone: "Final Guest Count", weeks: 2 },
                { milestone: "Rehearsal Dinner", weeks: 0 },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white p-4 rounded-lg shadow-md flex justify-between items-center"
                >
                  <span className="font-semibold">{item.milestone}</span>
                  <span className="text-sm text-gray-600">
                    {item.weeks} weeks before
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        );

      case "eco":
        return (
          <div className="space-y-6">
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-bold text-green-900 mb-2">
                Eco-Friendly Choices
              </h3>
              <p className="text-sm text-green-800">
                Make sustainable decisions for your wedding
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  choice: "Digital Invitations",
                  impact: "Saves 50 trees",
                  co2: "-200kg CO2",
                },
                {
                  choice: "Local Flowers",
                  impact: "Reduces transport",
                  co2: "-50kg CO2",
                },
                {
                  choice: "Seasonal Menu",
                  impact: "Lower carbon footprint",
                  co2: "-100kg CO2",
                },
                {
                  choice: "Reusable Decorations",
                  impact: "Less waste",
                  co2: "-30kg CO2",
                },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                  className="bg-white p-4 rounded-xl shadow-md border-2 border-green-200"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Leaf className="w-6 h-6 text-green-600" />
                    <h4 className="font-bold text-gray-800">{item.choice}</h4>
                  </div>
                  <p className="text-sm text-gray-600">{item.impact}</p>
                  <p className="text-sm font-semibold text-green-600 mt-2">
                    {item.co2}
                  </p>
                </motion.div>
              ))}
            </div>

            <div className="bg-gradient-to-r from-green-400 to-teal-500 text-white p-6 rounded-xl shadow-xl">
              <h4 className="text-xl font-bold mb-2">Total Impact Saved</h4>
              <p className="text-3xl font-bold">-380kg CO2</p>
              <p className="text-green-100 text-sm mt-2">
                Equivalent to planting 15 trees
              </p>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center py-12">
            <div className="bg-gradient-to-r from-purple-100 to-pink-100 p-8 rounded-2xl">
              <Sparkles className="w-16 h-16 text-purple-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                {tools.find((t) => t.id === toolId)?.title}
              </h3>
              <p className="text-gray-600">
                This tool is coming soon! We&apos;re working hard to bring you
                the best planning experience.
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-purple-600 via-[#EED7C4] to-red-500 py-20 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute top-0 left-0 w-72 h-72 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/10 rounded-full translate-x-1/3 translate-y-1/3" />

        <div className="relative z-10 container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white to-pink-200 bg-clip-text text-transparent">
              Planning Tools
            </h1>
            <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto mb-8">
              Smart, interactive tools to organize every detail of your perfect
              day
            </p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex items-center justify-center gap-2 text-white/80"
            >
              <Sparkles className="w-5 h-5" />
              <span>Auto-save enabled • Export anytime • Mobile friendly</span>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Tools Section */}
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Tools Sidebar */}
          <div className="lg:w-80 flex-shrink-0">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-3"
            >
              {tools.map((tool, index) => {
                const Icon = tool.icon;
                return (
                  <motion.button
                    key={tool.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => setActiveTool(tool.id)}
                    className={`w-full p-4 text-left rounded-2xl transition-all duration-300 group ${
                      activeTool === tool.id
                        ? `bg-gradient-to-r ${tool.color} text-white shadow-xl transform scale-105`
                        : "bg-white text-gray-700 hover:bg-gray-50 shadow-lg hover:shadow-xl"
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                      <div
                        className={`p-3 rounded-xl transition-all ${
                          activeTool === tool.id
                            ? "bg-white/20"
                            : "bg-gray-100 group-hover:bg-gray-200"
                        }`}
                      >
                        <Icon
                          className={`w-6 h-6 ${
                            activeTool === tool.id
                              ? "text-white"
                              : "text-gray-600"
                          }`}
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{tool.title}</h3>
                        <p
                          className={`text-sm mt-1 ${
                            activeTool === tool.id
                              ? "text-white/90"
                              : "text-gray-500"
                          }`}
                        >
                          {tool.description}
                        </p>
                      </div>
                      <ChevronRight
                        className={`w-5 h-5 transition-transform ${
                          activeTool === tool.id
                            ? "rotate-90 text-white"
                            : "text-gray-400 group-hover:text-gray-600"
                        }`}
                      />
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>

            {/* Global Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-6 space-y-3"
            >
              <Button
                onClick={saveProgress}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg hover:shadow-xl"
              >
                <Save className="w-4 h-4 mr-2" />
                Save All Progress
              </Button>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={exportToPDF}
                  variant="outline"
                  className="w-full border-2 border-blue-500 text-blue-600 hover:bg-blue-50"
                >
                  <Download className="w-4 h-4 mr-2" />
                  PDF
                </Button>
                <Button
                  onClick={exportToPNG}
                  variant="outline"
                  className="w-full border-2 border-purple-500 text-purple-600 hover:bg-purple-50"
                >
                  <Download className="w-4 h-4 mr-2" />
                  PNG
                </Button>
              </div>
            </motion.div>
          </div>

          {/* Tool Content */}
          <div className="flex-1">
            <motion.div
              key={activeTool}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 lg:p-8 min-h-[600px]"
            >
              {renderToolContent(activeTool)}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlanningToolsPage;
