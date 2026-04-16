import { ImageResponse } from 'next/og'

// Route segment config
export const runtime = 'edge'

// Image metadata
export const size = {
  width: 32,
  height: 32,
}
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      // Ensure the container is exactly the same size as the exported metadata
      <div
        tw="flex h-full w-full items-center justify-center rounded-lg bg-slate-950 text-sm font-semibold text-white"
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          backgroundColor: '#020617', // Manual fallback for slate-950
          borderRadius: '25%',       // Manual fallback for rounded-2xl
          color: 'white',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '16px',
        }}
      >
        R
      </div>
    ),
    {
      ...size,
    }
  )
}
