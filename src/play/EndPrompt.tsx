import { Fragment, useState } from 'react'
import './EndPrompt.css'

function reply(command: string, tools: string[], run: (name: string) => void) {
  switch (command) {
    case 'help':
      return <>试试 {['about', 'cat', 'tools', 'clear'].map((name, index) =>
        <Fragment key={name}>{index > 0 && ' · '}<button type="button" onClick={() => run(name)}>{name}</button></Fragment>
      )}</>
    case 'about':
      return <>我是姜晓雯，在杭州学市场营销，也和 AI 一起做桌宠和小工具。 <a href="#contact">找我聊聊 ↗</a></>
    case 'cat':
      return <>喵，我是沅汽咪！ <a href="#works">去吃一口披萨 ↗</a></>
    case 'tools':
      return tools.join(' · ')
    default:
      return <>没找到这个命令，输入 <button type="button" onClick={() => run('help')}>help</button> 看看。</>
  }
}

export function EndPrompt({ active, tools }: { active: boolean; tools: string[] }) {
  const [entry, setEntry] = useState('')
  const [command, setCommand] = useState('')
  const [last, setLast] = useState('')

  function run(text: string) {
    const name = text.trim().toLowerCase() || 'help'
    setCommand(name === 'clear' ? '' : name)
    setEntry('')
    setLast(name)
  }

  return <>
    <button className="end-paw cursor-target" type="button" aria-label="碰一碰沅汽咪的爪子"
      data-peek={active} onClick={() => run('cat')}>
      <span aria-hidden="true"><i/><i/><i/></span>
    </button>
    <div role="status" className="end-answer">
      {command && <div><code>$ {command}</code>{' '}{reply(command, tools, run)}</div>}
    </div>
    <form className="end-command" onSubmit={event => {
      event.preventDefault()
      run(entry)
    }}>
      <label htmlFor="end-command-input" aria-hidden="true">$</label>
      <input id="end-command-input" type="text" enterKeyHint="send" autoComplete="off"
        autoCorrect="off" autoCapitalize="off" spellCheck={false} maxLength={48}
        value={entry} onChange={event => setEntry(event.target.value)}
        aria-label="成长日志终端命令" placeholder="输入 help、cat 或 about"
        onKeyDown={event => {
          if (event.nativeEvent.isComposing) return
          if (event.key === 'Escape') {
            setCommand('')
            setEntry('')
          }
          if (event.key === 'ArrowUp' && last) {
            event.preventDefault()
            setEntry(last)
          }
        }}/>
      <button className="cursor-target" type="submit" aria-label="执行命令">↵</button>
    </form>
    <div className="end-shortcuts" role="group" aria-label="快捷命令">
      {Object.entries({ about: '关于我', cat: '沅汽咪', tools: '常用工具' }).map(([key, label]) =>
        <button key={key} type="button" aria-pressed={command === key}
          onClick={() => run(command === key ? 'clear' : key)}>{label}</button>
      )}
    </div>
  </>
}
