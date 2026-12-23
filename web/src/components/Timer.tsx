import React, { useState, useEffect, useRef } from 'react';
import "./Timer.css"
interface TimeTrackerProps {
    /** Previously tracked time, if resuming an existing entry */
    initialSeconds?: number;
    /** Called on pause with the total tracked seconds */
    onStop?: (totalSeconds: number) => void;
}

export const TimeTracker: React.FC<TimeTrackerProps> = ({
    initialSeconds = 0,
    onStop,
}) => {
    const [elapsedSeconds, setElapsedSeconds] = useState(initialSeconds);
    const [isRunning, setIsRunning] = useState(false);
    // Time banked from earlier runs, in ms, so pausing never drops fractions
    const bankedMsRef = useRef(initialSeconds * 1000);
    const startTimeRef = useRef<number | null>(null);

    useEffect(() => {
        if (!isRunning) return;

        const interval = setInterval(() => {
            if (startTimeRef.current === null) return;

            const totalMs = bankedMsRef.current + (Date.now() - startTimeRef.current);
            setElapsedSeconds(Math.floor(totalMs / 1000));
        }, 250); // Check 4x per second for responsive UI updates

        return () => clearInterval(interval);
    }, [isRunning]);

    const handleStart = () => {
        startTimeRef.current = Date.now();
        setIsRunning(true);
    };

    const handlePause = () => {
        if (startTimeRef.current === null) return;

        bankedMsRef.current += Date.now() - startTimeRef.current;
        startTimeRef.current = null;

        const total = Math.floor(bankedMsRef.current / 1000);
        setElapsedSeconds(total);
        setIsRunning(false);
        onStop?.(total);
    };

    const handleReset = () => {
        setIsRunning(false);
        setElapsedSeconds(initialSeconds);
        bankedMsRef.current = initialSeconds * 1000;
        startTimeRef.current = null;
    };

    const formatTime = (totalSeconds: number) => {
        const hours = Math.floor(totalSeconds / 3600);
        const mins = Math.floor((totalSeconds % 3600) / 60);
        const secs = totalSeconds % 60;
        return [hours, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
    };

    const saveTrackedTime = () => {
        console.log("time tracked " + elapsedSeconds)
    }

    return (
        <div className="timerContainer">
            <div className="timerText">
                {formatTime(elapsedSeconds)}
            </div>
            <div className="timer">
                <button
                    className={isRunning ? "stopButton" : "startButton"}
                    onClick={isRunning ? handlePause : handleStart}
                >
                    {isRunning ? 'Stop' : 'Start'}
                </button>
                <button className="resetButton" onClick={handleReset}>
                    Reset
                </button>
                <button className="saveButton" onClick={() => {handlePause(); saveTrackedTime();}}>
                    Save
                </button>
            </div>
        </div>
    );
};