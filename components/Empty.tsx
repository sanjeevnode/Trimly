import React from 'react'

type EmptyProps = {
    title: string;
}

function Empty({ title }: EmptyProps) {
    return (
        <div id={title} className='wrap flex min-h-[60vh] w-full flex-col items-start justify-center gap-3'>
            <h1 className='text-[var(--text-3xl)]'>{title}</h1>
            <p className='text-ink-2'>This section is in progress, please come back later</p>
        </div>
    )
}

export default Empty
