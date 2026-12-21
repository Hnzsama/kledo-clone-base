import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
        >
            <rect
                x="7"
                y="7"
                width="7.2"
                height="26"
                rx="2.6"
                fill="currentColor"
            />
            <path
                d="M16.8 19.2L27.9 8.1C28.9 7.1 30.5 7.1 31.5 8.1L32.6 9.2C33.6 10.2 33.6 11.8 32.6 12.8L21.6 23.8L16.8 19.2Z"
                fill="currentColor"
            />
            <path
                d="M19.8 19.6L32.4 29.1C33.5 29.9 33.7 31.5 32.9 32.6C32.1 33.7 30.5 33.9 29.4 33.1L15.6 22.7L19.8 19.6Z"
                fill="currentColor"
                opacity="0.78"
            />
        </svg>
    );
}
