import { useEffect, useRef, useState } from "react";

const TypingText = ({ text, speed = 80, className = "" }) => {
  const [displayText, setDisplayText] = useState("");
  const indexRef = useRef(0);
  const timeoutRef = useRef(null);

  useEffect(() => {
    setDisplayText("");
    indexRef.current = 0;

    const type = () => {
      if (indexRef.current < text.length) {
        setDisplayText(text.slice(0, indexRef.current + 1));
        indexRef.current++;
        timeoutRef.current = setTimeout(type, speed);
      }
    };

    type();

    return () => clearTimeout(timeoutRef.current);
  }, [text, speed]);

  return <h1 className={className}>{displayText}</h1>;
};

export default TypingText;