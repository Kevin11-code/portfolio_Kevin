import React from "react";
import { motion } from "framer-motion";

import { styles } from "../styles";
import { SectionWrapper } from "../hoc";
import { fadeIn, textVariant } from "../utils/motion";
import { recognition } from "../constants";

const kindColor = {
  Award: "green-text-gradient",
  Publication: "blue-text-gradient",
  "Open source": "pink-text-gradient",
};

const RecognitionCard = ({ index, kind, title, org, detail, link }) => (
  <motion.div
    variants={fadeIn("", "spring", index * 0.2, 0.75)}
    className="bg-black-200 p-8 rounded-3xl xs:w-[320px] w-full flex flex-col"
  >
    <p className={`text-[14px] font-semibold uppercase tracking-wider ${kindColor[kind] || "text-secondary"}`}>
      {kind}
    </p>
    <h3 className="mt-3 text-white font-bold text-[20px] leading-snug">{title}</h3>
    <p className="mt-1 text-secondary text-[13px]">{org}</p>
    <p className="mt-4 text-white-100 text-[15px] leading-[24px] flex-1">{detail}</p>
    {link && (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 text-[14px] text-[#915EFF] hover:underline"
      >
        View &rarr;
      </a>
    )}
  </motion.div>
);

const Recognition = () => (
  <div className="mt-12 bg-black-100 rounded-[20px]">
    <div className={`bg-tertiary rounded-2xl ${styles.padding} min-h-[300px]`}>
      <motion.div variants={textVariant()}>
        <p className={styles.sectionSubText}>Awards, research &amp; open source</p>
        <h2 className={styles.sectionHeadText}>Recognition.</h2>
      </motion.div>
    </div>
    <div className={`-mt-20 pb-14 ${styles.paddingX} flex flex-wrap gap-7`}>
      {recognition.map((item, index) => (
        <RecognitionCard key={item.title} index={index} {...item} />
      ))}
    </div>
  </div>
);

export default SectionWrapper(Recognition, "recognition");
