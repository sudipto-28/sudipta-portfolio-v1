import type { CSSProperties } from "react";
import Image from "next/image";
import SectionHead from "@/components/SectionHead";
import { REVIEWS, SECTIONS } from "@/lib/content";

export default function Reviews() {
  const head = SECTIONS.reviews;
  return (
    <section id="reviews" className="section reviews" data-scene="3" data-alpha="0.22" data-x="1.36">
      <div className="wrap">
        <SectionHead eyebrow={head.eyebrow} title={head.title} accent={head.accent} />

        <div className="reviews__grid">
          {REVIEWS.map((review, i) => (
            <figure
              key={review.name}
              className="review card"
              data-spot
              data-reveal
              style={{ "--d": `${(i % 3) * 80}ms` } as CSSProperties}
            >
              <span className="review__mark" aria-hidden="true">
                “
              </span>
              <blockquote className="review__text">{review.text}</blockquote>
              <figcaption className="review__who">
                <Image
                  className="review__photo"
                  src={review.image}
                  alt=""
                  width={44}
                  height={44}
                />
                <span className="review__id">
                  <strong>{review.name}</strong>
                  <span>{review.role}</span>
                </span>
                <span className="label review__via">{review.platform}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
