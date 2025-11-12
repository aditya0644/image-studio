import React from 'react';

interface GeneratedVideoProps {
    src: string;
}

const GeneratedVideo: React.FC<GeneratedVideoProps> = ({ src }) => {
    return (
        <div className="w-full mt-4">
            <video
                src={src}
                controls
                autoPlay
                loop
                muted
                className="rounded-lg shadow-lg w-full"
            >
                Your browser does not support the video tag.
            </video>
            <a
                href={src}
                download={`ai-animated-${Date.now()}.mp4`}
                className="mt-4 inline-block w-full text-center bg-gray-700 text-white font-bold py-3 px-4 rounded-lg hover:bg-gray-600 transition-colors"
            >
                Download Video
            </a>
        </div>
    );
};

export default GeneratedVideo;
