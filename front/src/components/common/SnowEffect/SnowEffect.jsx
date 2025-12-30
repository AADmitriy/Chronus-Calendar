import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import styles from "./SnowEffect.module.css";

export default function SnowEffect() {
    const containerRef = useRef(null);
    const theme = useSelector((state) => state.theme.theme);
    const isLightTheme = theme === 'light';

    // Update existing snowflakes when theme changes
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const snowflakes = container.querySelectorAll(`.${styles.snowflake}`);
        snowflakes.forEach((snowflake) => {
            if (isLightTheme) {
                snowflake.classList.add(styles.snowflakeLight);
            } else {
                snowflake.classList.remove(styles.snowflakeLight);
            }
        });
    }, [isLightTheme]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        // Create snowflakes with infinite continuous snowfall
        const createSnowflake = () => {
            const snowflake = document.createElement("div");
            snowflake.className = styles.snowflake;
            
            // Add cyan blue color for light theme
            if (isLightTheme) {
                snowflake.classList.add(styles.snowflakeLight);
            }
            
            // Random size between 3px and 10px for more variety
            const size = Math.random() * 7 + 3;
            snowflake.style.width = `${size}px`;
            snowflake.style.height = `${size}px`;
            
            // Random horizontal position (0% to 100%)
            snowflake.style.left = `${Math.random() * 100}%`;
            
            // Random animation duration between 4s and 12s for varied speeds
            const duration = Math.random() * 8 + 4;
            snowflake.style.animationDuration = `${duration}s`;
            
            // Random horizontal drift (left or right)
            const driftAmount = (Math.random() - 0.5) * 200; // -100px to +100px
            snowflake.style.setProperty('--drift', `${driftAmount}px`);
            
            // Random rotation speed
            const rotationSpeed = Math.random() * 360 + 180; // 180deg to 540deg
            snowflake.style.setProperty('--rotation', `${rotationSpeed}deg`);
            
            // Random opacity between 0.4 and 1.0
            snowflake.style.opacity = Math.random() * 0.6 + 0.4;
            
            // Random animation variation (for different falling patterns)
            const animationVariation = Math.floor(Math.random() * 3);
            if (animationVariation === 1) {
                snowflake.classList.add(styles.snowflakeSlow);
            } else if (animationVariation === 2) {
                snowflake.classList.add(styles.snowflakeFast);
            }
            
            container.appendChild(snowflake);

            // Remove snowflake after it reaches the bottom
            setTimeout(() => {
                if (snowflake.parentNode) {
                    snowflake.parentNode.removeChild(snowflake);
                }
            }, duration * 1000 + 1000);
        };

        // Create initial snowflakes spread across the screen
        const initialCount = 80;
        for (let i = 0; i < initialCount; i++) {
            setTimeout(() => createSnowflake(), i * 50);
        }

        // Continuously create new snowflakes for infinite snowfall
        // Spawn rate: every 100-200ms randomly for natural flow
        let isActive = true;
        let spawnTimeoutId = null;
        
        const spawnSnowflake = () => {
            if (!isActive) return;
            createSnowflake();
            const nextSpawn = Math.random() * 100 + 100; // 100-200ms
            spawnTimeoutId = setTimeout(spawnSnowflake, nextSpawn);
        };
        
        // Start continuous spawning after initial batch
        spawnTimeoutId = setTimeout(() => {
            if (isActive) {
                spawnSnowflake();
            }
        }, initialCount * 50);

        return () => {
            isActive = false;
            if (spawnTimeoutId) {
                clearTimeout(spawnTimeoutId);
            }
            // Clean up remaining snowflakes
            if (container) {
                container.innerHTML = "";
            }
        };
    }, []); // Only run once on mount

    return <div ref={containerRef} className={styles.snowContainer}></div>;
}

