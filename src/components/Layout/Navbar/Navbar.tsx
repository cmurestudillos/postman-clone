import type { ReactNode } from 'react'

interface NavbarProps {
  rightContent?: ReactNode
}

export default function Navbar({ rightContent }: NavbarProps) {
  return (
    <div className='fixed top-0 w-full z-40 border-t-4 border-orange-500 bg-white dark:bg-slate-900 shadow-sm'>
      <div className='border-b border-gray-200 dark:border-slate-700'>
        <div className='flex items-center justify-between max-w-full px-4'>
          <span className='py-3 text-xl font-semibold text-orange-500'>
            POSTMAN CLONE
          </span>
          {rightContent && (
            <div className='flex items-center gap-2 py-3'>
              {rightContent}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
