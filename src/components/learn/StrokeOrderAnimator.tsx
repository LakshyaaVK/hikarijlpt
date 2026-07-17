"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface StrokeOrderAnimatorProps {
  character: string;
}

interface StrokeNumber {
  text: string;
  x: number;
  y: number;
}

interface StrokeData {
  paths: string[];
  numbers: StrokeNumber[];
}

// In-memory global cache for loaded SVGs to make rendering instantaneous on revisit
const svgCache: Record<string, StrokeData> = {};

/**
 * Prefetch helper that loads, parses, and caches the stroke SVGs of next characters
 * in the background.
 */
export async function prefetchStrokeSvg(character: string): Promise<void> {
  if (svgCache[character]) return;
  
  try {
    const code = character.charCodeAt(0);
    const hex = code.toString(16).padStart(5, "0");
    const url = `https://cdn.jsdelivr.net/gh/KanjiVG/kanjivg@latest/kanji/${hex}.svg`;
    
    const response = await fetch(url);
    if (!response.ok) return;
    
    const svgText = await response.text();
    
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgText, "image/svg+xml");
    
    const pathElements = Array.from(doc.querySelectorAll("path"));
    const extractedPaths = pathElements
      .map((p) => p.getAttribute("d") || "")
      .filter((d) => d.length > 0);

    const textElements = Array.from(doc.querySelectorAll("text"));
    const extractedNumbers = textElements.map((txt) => {
      const text = txt.textContent || "";
      const transform = txt.getAttribute("transform") || "";
      const nums = transform.match(/[\d\.-]+/g) || [];
      let x = 0;
      let y = 0;
      if (nums.length >= 6) {
        x = parseFloat(nums[4]);
        y = parseFloat(nums[5]);
      } else if (txt.hasAttribute("x") && txt.hasAttribute("y")) {
        x = parseFloat(txt.getAttribute("x") || "0");
        y = parseFloat(txt.getAttribute("y") || "0");
      }
      return { text, x, y };
    });

    if (extractedPaths.length > 0) {
      svgCache[character] = { paths: extractedPaths, numbers: extractedNumbers };
    }
  } catch (err) {
    console.warn("Failed to prefetch SVG for character:", character, err);
  }
}

export default function StrokeOrderAnimator({ character }: StrokeOrderAnimatorProps) {
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [paths, setPaths] = useState<string[]>([]);
  const [numbers, setNumbers] = useState<StrokeNumber[]>([]);

  useEffect(() => {
    // Check if character is already cached in memory
    if (svgCache[character]) {
      setPaths(svgCache[character].paths);
      setNumbers(svgCache[character].numbers);
      setStatus("success");
      return;
    }

    let active = true;

    async function fetchStrokeSvg() {
      try {
        setStatus("loading");
        const code = character.charCodeAt(0);
        const hex = code.toString(16).padStart(5, "0");
        
        // Fetch from jsDelivr CDN
        const url = `https://cdn.jsdelivr.net/gh/KanjiVG/kanjivg@latest/kanji/${hex}.svg`;
        const response = await fetch(url);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch stroke SVG for character: ${character}`);
        }
        
        const svgText = await response.text();
        
        if (!active) return;

        // Parse SVG string
        const parser = new DOMParser();
        const doc = parser.parseFromString(svgText, "image/svg+xml");
        
        // Extract stroke paths
        const pathElements = Array.from(doc.querySelectorAll("path"));
        const extractedPaths = pathElements
          .map((p) => p.getAttribute("d") || "")
          .filter((d) => d.length > 0);

        // Extract stroke numbers
        const textElements = Array.from(doc.querySelectorAll("text"));
        const extractedNumbers = textElements.map((txt) => {
          const text = txt.textContent || "";
          const transform = txt.getAttribute("transform") || "";
          
          // Extract x and y coordinates from matrix(1 0 0 1 X Y) or matrix(1,0,0,1,X,Y)
          const nums = transform.match(/[\d\.-]+/g) || [];
          let x = 0;
          let y = 0;
          if (nums.length >= 6) {
            x = parseFloat(nums[4]);
            y = parseFloat(nums[5]);
          } else if (txt.hasAttribute("x") && txt.hasAttribute("y")) {
            x = parseFloat(txt.getAttribute("x") || "0");
            y = parseFloat(txt.getAttribute("y") || "0");
          }
          return { text, x, y };
        });

        if (extractedPaths.length === 0) {
          throw new Error("No paths found in SVG");
        }

        // Cache it for subsequent requests
        svgCache[character] = { paths: extractedPaths, numbers: extractedNumbers };

        setPaths(extractedPaths);
        setNumbers(extractedNumbers);
        setStatus("success");
      } catch (err) {
        console.error("Error fetching stroke order animation:", err);
        if (active) {
          setStatus("error");
        }
      }
    }

    fetchStrokeSvg();

    return () => {
      active = false;
    };
  }, [character]);

  if (status === "loading") {
    return (
      <div className="text-[8rem] font-black jp-text text-foreground opacity-20 select-none animate-pulse">
        {character}
      </div>
    );
  }

  if (status === "error") {
    // Return standard static text on error
    return (
      <h2 className="font-black jp-text text-foreground text-[8rem] leading-none select-none drop-shadow-2xl">
        {character}
      </h2>
    );
  }

  return (
    <svg viewBox="0 0 109 109" className="w-full h-full text-foreground select-none">
      {/* Centered cross grid guide */}
      <g stroke="currentColor" strokeWidth={0.5} strokeDasharray="3,3" className="text-muted-foreground/30">
        <line x1={0} y1={54.5} x2={109} y2={54.5} />
        <line x1={54.5} y1={0} x2={54.5} y2={109} />
      </g>
      
      {/* Background outline of character */}
      {paths.map((d, i) => (
        <path
          key={`outline-${i}`}
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-muted-foreground/15"
        />
      ))}

      {/* Foreground animated strokes (duration 0.3s, delay 0.35s per stroke for fast/proper speed) */}
      {paths.map((d, i) => (
        <motion.path
          key={`stroke-${i}`}
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-primary"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: 0.3,
            delay: i * 0.35,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Stroke numbers */}
      {numbers.map((num, i) => (
        <motion.text
          key={`num-${i}`}
          x={num.x}
          y={num.y}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: i * 0.35 + 0.05 }}
          className="fill-primary font-bold text-[9px] pointer-events-none select-none"
        >
          {num.text}
        </motion.text>
      ))}
    </svg>
  );
}
