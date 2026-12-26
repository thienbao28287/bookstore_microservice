import { faChevronLeft, faChevronRight } from '../../../../assets/icons'
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircle, faPause, faPlay } from '@fortawesome/free-solid-svg-icons'
import { ROUTES } from '../../../../constants/routes'
import kafka from '../../../../assets/images/book-banner.webp'
import matBiec from '../../../../assets/images/mat-biec-banner.webp'
import nhaGiaKim from '../../../../assets/images/nha-gia-kim-banner.webp'

const slides = [
  { id: 1, title: 'Kafka bên bờ biển', image: kafka },
  { id: 2, title: 'Mắt biếc', image: matBiec },
  { id: 3, title: 'Nhà giả kim', image: nhaGiaKim },
]

export function BookBanner(): ReactNode {
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState((): boolean =>
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [hovered, setHovered] = useState(false)

  function showSlide(next: number): void {
    const element = track.current
    if (!element) return
    const position = (next + slides.length) % slides.length
    element.scrollTo({ left: element.clientWidth * position })
  }

  useEffect((): (() => void) | undefined => {
    if (!playing || hovered) return
    const timer = window.setTimeout((): void => showSlide(index + 1), 7000)
    return (): void => window.clearTimeout(timer)
  }, [index, playing, hovered])

  function syncIndex(): void {
    const element = track.current
    if (element && element.clientWidth) setIndex(Math.round(element.scrollLeft / element.clientWidth))
  }

  return (
    <section className="book-banner" aria-label="Sách nổi bật"
      onMouseEnter={(): void => setHovered(true)} onMouseLeave={(): void => setHovered(false)}>
      <div className="banner-slides" ref={track} onScroll={syncIndex}
        onTouchStart={(): void => setPlaying(false)}>
        {slides.map((slide: typeof slides[number]): ReactNode => (
          <Link key={slide.id} to={ROUTES.book(slide.id)} aria-label={'Xem chi tiết ' + slide.title}>
            <img src={slide.image} alt={slide.title} width={1774} height={887} />
          </Link>
        ))}
      </div>
      <div className="banner-controls">
        <button type="button" aria-label="Sách trước" onClick={(): void => showSlide(index - 1)}>
          <FontAwesomeIcon icon={faChevronLeft} />
        </button>
        {slides.map((slide: typeof slides[number], position: number): ReactNode => (
          <button key={slide.id} type="button" className="banner-dot" aria-label={'Hiển thị ' + slide.title}
            aria-pressed={position === index} onClick={(): void => showSlide(position)}>
            <FontAwesomeIcon icon={faCircle} />
          </button>
        ))}
        <button type="button" aria-label="Sách tiếp theo" onClick={(): void => showSlide(index + 1)}>
          <FontAwesomeIcon icon={faChevronRight} />
        </button>
        <button type="button" aria-label={playing ? 'Tạm dừng tự chuyển ảnh' : 'Bật tự chuyển ảnh'}
          onClick={(): void => setPlaying(!playing)}>
          <FontAwesomeIcon icon={playing ? faPause : faPlay} />
        </button>
      </div>
    </section>
  )
}
