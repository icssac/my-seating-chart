import React, { useState } from 'react';
import { Users, Shuffle, Download } from 'lucide-react';

export default function SeatingChart() {
  const [students, setStudents] = useState('');
  const [seatingChart, setSeatingChart] = useState([]);
  const [isGenerated, setIsGenerated] = useState(false);

  const COLS = 8;
  const ROWS = 4;

  const generateSeating = () => {
    const studentList = students
      .split('\n')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    if (studentList.length === 0) {
      alert('Please enter student names');
      return;
    }

    if (studentList.length < 1 || studentList.length > 64) {
      alert('Please enter between 1 and 64 students');
      return;
    }

    // Shuffle students
    const shuffled = [...studentList].sort(() => Math.random() - 0.5);
    
    const totalSeats = COLS * ROWS; // 32 seats
    const numStudents = shuffled.length;
    
    // Create array to track seat assignments
    const seatAssignments = Array(totalSeats).fill(0);
    
    // First pass: fill all seats with 1 student each (up to 32)
    const studentsForSingleSeating = Math.min(numStudents, totalSeats);
    for (let i = 0; i < studentsForSingleSeating; i++) {
      seatAssignments[i] = 1;
    }
    
    // Second pass: if we have more than 32 students, add second student to seats
    if (numStudents > totalSeats) {
      const extraStudents = numStudents - totalSeats;
      
      // Add second students to seats until all students are assigned
      for (let i = 0; i < extraStudents; i++) {
        seatAssignments[i] = 2;
      }
    }
    
    // Shuffle seat assignments to randomize which seats are filled
    const seatIndices = Array.from({length: totalSeats}, (_, i) => i);
    const shuffledIndices = seatIndices.sort(() => Math.random() - 0.5);
    const randomizedAssignments = Array(totalSeats).fill(0);
    
    for (let i = 0; i < totalSeats; i++) {
      randomizedAssignments[shuffledIndices[i]] = seatAssignments[i];
    }
    
    // Assign students to seats
    const chart = [];
    let studentIndex = 0;

    for (let row = 0; row < ROWS; row++) {
      const rowSeats = [];
      for (let col = 0; col < COLS; col++) {
        const seatIdx = row * COLS + col;
        const numInSeat = randomizedAssignments[seatIdx];
        const studentsInSeat = [];
        
        for (let i = 0; i < numInSeat && studentIndex < shuffled.length; i++) {
          studentsInSeat.push(shuffled[studentIndex++]);
        }
        
        rowSeats.push(studentsInSeat);
      }
      chart.push(rowSeats);
    }

    setSeatingChart(chart);
    setIsGenerated(true);
  };

  const downloadChart = () => {
    let text = 'SEATING CHART\n\nFRONT OF ROOM\n\n';
    seatingChart.forEach((row, rowIndex) => {
      text += `Row ${rowIndex + 1}:\n`;
      row.forEach((seat, colIndex) => {
        if (seat.length > 0) {
          text += `  Seat ${colIndex + 1}: ${seat.join(' & ')}\n`;
        }
      });
      text += '\n';
    });

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'seating-chart.txt';
    a.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <Users className="w-8 h-8 text-indigo-600" />
            <h1 className="text-3xl font-bold text-gray-800">Classroom Seating Chart</h1>
          </div>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Enter Student Names (one per line):
            </label>
            <textarea
              value={students}
              onChange={(e) => setStudents(e.target.value)}
              className="w-full h-40 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="John Smith&#10;Jane Doe&#10;Mike Johnson&#10;..."
            />
            <p className="text-sm text-gray-500 mt-2">
              Total students: {students.split('\n').filter(s => s.trim().length > 0).length} (1-64 students)
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={generateSeating}
              className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              <Shuffle className="w-5 h-5" />
              Generate Seating Chart
            </button>
            
            {isGenerated && (
              <button
                onClick={downloadChart}
                className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
              >
                <Download className="w-5 h-5" />
                Download
              </button>
            )}
          </div>
        </div>

        {isGenerated && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-center mb-6">
              <div className="inline-block bg-gray-800 text-white px-8 py-3 rounded-lg text-lg font-bold">
                FRONT OF ROOM
              </div>
            </div>
            
            <div className="space-y-4">
              {seatingChart.map((row, rowIndex) => (
                <div key={rowIndex}>
                  <div className="text-sm font-medium text-gray-600 mb-2">
                    Row {rowIndex + 1}
                  </div>
                  <div className="flex justify-center gap-12">
                    {/* Left 3 columns */}
                    <div className="grid grid-cols-3 gap-2">
                      {row.slice(0, 3).map((seat, colIndex) => (
                        <div
                          key={colIndex}
                          className={`border-2 rounded-lg p-3 w-28 h-20 flex items-center justify-center text-center ${
                            seat.length === 0
                              ? 'border-gray-200 bg-gray-50'
                              : seat.length === 2
                              ? 'border-purple-400 bg-purple-50'
                              : 'border-indigo-400 bg-indigo-50'
                          }`}
                        >
                          {seat.length > 0 ? (
                            <div className="text-xs font-medium text-gray-800">
                              {seat.map((name, idx) => (
                                <div key={idx} className="leading-tight">{name}</div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-gray-400 text-xs">Empty</span>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Middle 3 columns */}
                    <div className="grid grid-cols-3 gap-2">
                      {row.slice(3, 6).map((seat, colIndex) => (
                        <div
                          key={colIndex + 3}
                          className={`border-2 rounded-lg p-3 w-28 h-20 flex items-center justify-center text-center ${
                            seat.length === 0
                              ? 'border-gray-200 bg-gray-50'
                              : seat.length === 2
                              ? 'border-purple-400 bg-purple-50'
                              : 'border-indigo-400 bg-indigo-50'
                          }`}
                        >
                          {seat.length > 0 ? (
                            <div className="text-xs font-medium text-gray-800">
                              {seat.map((name, idx) => (
                                <div key={idx} className="leading-tight">{name}</div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-gray-400 text-xs">Empty</span>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Right 2 columns */}
                    <div className="grid grid-cols-2 gap-2">
                      {row.slice(6, 8).map((seat, colIndex) => (
                        <div
                          key={colIndex + 6}
                          className={`border-2 rounded-lg p-3 w-28 h-20 flex items-center justify-center text-center ${
                            seat.length === 0
                              ? 'border-gray-200 bg-gray-50'
                              : seat.length === 2
                              ? 'border-purple-400 bg-purple-50'
                              : 'border-indigo-400 bg-indigo-50'
                          }`}
                        >
                          {seat.length > 0 ? (
                            <div className="text-xs font-medium text-gray-800">
                              {seat.map((name, idx) => (
                                <div key={idx} className="leading-tight">{name}</div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-gray-400 text-xs">Empty</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-6 text-sm text-gray-600 text-center">
              Purple seats have 2 students | Blue seats have 1 student | Gray seats are empty
            </div>
          </div>
        )}
      </div>
    </div>
  );
}