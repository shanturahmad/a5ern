
import React, { useState, useCallback, useMemo } from 'react';
import { Person } from './types';
import UserCard from './components/UserCard';

const UploadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
);

const SearchIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);


const App: React.FC = () => {
    const [allData, setAllData] = useState<Person[]>([]);
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [fileName, setFileName] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const parseCSV = (content: string): Person[] => {
        const lines = content.split('\n').filter(line => line.trim() !== '');
        if (lines.length < 2) throw new Error("CSV file must have a header and at least one data row.");

        const headerLine = lines[0].trim();
        // Handle potential BOM character in UTF-8 CSV files
        const headers = headerLine.replace(/\uFEFF/g, '').split(',').map(h => h.trim());
        
        const nameIndex = headers.indexOf('الاسم الرباعي');
        const idIndex = headers.indexOf('رقم لهوية');

        if (nameIndex === -1 || idIndex === -1) {
            throw new Error("CSV file is missing required columns: 'الاسم الرباعي' or 'رقم لهوية'.");
        }

        return lines.slice(1).map(line => {
            const values = line.split(',').map(v => v.trim());
            const idNumber = values[idIndex] || 'N/A';
            return {
                fullName: values[nameIndex] || 'Unknown Name',
                idNumber: idNumber,
                membershipNumber: idNumber, // Using ID as membership number as requested
                profilePhotoUrl: '', // This will use the placeholder in the card
            };
        });
    };
    
    const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsLoading(true);
        setError(null);
        setFileName(null);
        setAllData([]);
        setSearchTerm('');

        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const content = e.target?.result as string;
                let parsedData: Person[];

                if (file.type === 'text/csv') {
                    parsedData = parseCSV(content);
                } else if (file.type === 'application/json') {
                    parsedData = JSON.parse(content);
                } else {
                    throw new Error("Unsupported file type. Please upload a CSV or JSON file.");
                }

                setAllData(parsedData);
                setFileName(file.name);
            } catch (err: any) {
                setError(`Error parsing file: ${err.message}`);
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        reader.onerror = () => {
            setError("Failed to read the file.");
            setIsLoading(false);
        };
        
        reader.readAsText(file);
    }, []);
    
    const filteredData = useMemo(() => {
        if (!searchTerm) return [];
        return allData.filter(person =>
            person.fullName.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm, allData]);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center p-4 sm:p-6 md:p-8">
            <div className="w-full max-w-4xl mx-auto">
                <header className="text-center mb-8">
                    <h1 className="text-4xl sm:text-5xl font-bold text-gray-800">Member Search Portal</h1>
                    <p className="text-lg text-gray-500 mt-2">Upload your data file and start searching for members.</p>
                </header>

                <main className="bg-white p-6 sm:p-8 rounded-xl shadow-md border border-gray-200">
                    <div className="flex flex-col md:flex-row items-center gap-4">
                        <label htmlFor="file-upload" className="w-full md:w-auto cursor-pointer bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors duration-300 flex items-center justify-center whitespace-nowrap">
                            <UploadIcon />
                            {isLoading ? 'Loading...' : 'Upload Data File'}
                        </label>
                        <input id="file-upload" type="file" accept=".csv, .json" className="hidden" onChange={handleFileChange} disabled={isLoading} />

                        <div className="relative w-full">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                               <SearchIcon/>
                            </div>
                            <input
                                type="text"
                                placeholder="Type a person's name to search..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                disabled={allData.length === 0 || isLoading}
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out disabled:bg-gray-100 disabled:cursor-not-allowed"
                            />
                        </div>
                    </div>

                    <div className="mt-4 text-center text-sm">
                        {error && <p className="text-red-500 font-medium">{error}</p>}
                        {fileName && !error && <p className="text-green-600 font-medium">Successfully loaded <span className="font-bold">{fileName}</span>. Found {allData.length} records.</p>}
                        {!fileName && !isLoading && !error && <p className="text-gray-500">Please upload a CSV or JSON file to begin.</p>}
                    </div>
                </main>

                <section className="mt-8">
                    <div className="space-y-4">
                        {searchTerm && filteredData.length > 0 && filteredData.map(person => (
                            <UserCard key={person.idNumber} person={person} />
                        ))}

                        {searchTerm && filteredData.length === 0 && (
                             <div className="text-center py-10 px-6 bg-white rounded-lg shadow-sm border border-gray-200">
                                <p className="text-gray-600 text-lg">No results found for "<span className="font-semibold text-gray-800">{searchTerm}</span>".</p>
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default App;

