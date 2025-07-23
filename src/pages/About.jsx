import React from 'react';
import { Link } from 'react-router-dom';

const About = () => {
  return (
    <div className="min-h-screen bg-cream-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4">
            Taruni Banerjee
          </h1>
          <p className="text-xl text-primary-100 mb-2">
            Investigative Journalist | Storyteller
          </p>
          <p className="text-lg text-primary-200 max-w-2xl mx-auto">
            কথা/कोथा Undercover<br />
            The fourth pillar of democracy, that isn't painfully despotic.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose prose-lg max-w-none">
            
            {/* Bio Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start mb-16">
              <div>
                <h2 className="text-3xl font-serif font-bold text-gray-900 mb-6">About Me</h2>
                <p className="text-lg text-gray-700 mb-6 leading-relaxed">
                  Taruni Banerjee crafts narratives that dig beneath the surface—on social justice, personal identity, and the human stories behind headlines. With a passion for giving voice to underserved communities, Taruni's writing bridges insightful analysis and heartfelt storytelling.
                </p>
                <p className="text-lg text-gray-700 leading-relaxed">
                  Based in India, she contributes thought-provoking features to cultural and current‑affairs platforms, always seeking to illuminate untold stories and foster understanding through story-driven journalism.
                </p>
              </div>
              
              <div className="bg-white rounded-lg p-8 shadow-sm">
                <h3 className="text-xl font-serif font-semibold text-gray-900 mb-6">Areas of Focus</h3>
                <ul className="space-y-4">
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-primary-600 rounded-full mr-4 mt-3 flex-shrink-0"></span>
                    <span className="text-gray-800 font-medium">Social Justice</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-primary-600 rounded-full mr-4 mt-3 flex-shrink-0"></span>
                    <span className="text-gray-800 font-medium">Human Rights</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-primary-600 rounded-full mr-4 mt-3 flex-shrink-0"></span>
                    <span className="text-gray-800 font-medium">Cultural Identity</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-primary-600 rounded-full mr-4 mt-3 flex-shrink-0"></span>
                    <span className="text-gray-800 font-medium">Investigative Features</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Approach & Mission */}
            <div className="bg-cream-200 rounded-lg p-8 mb-16">
              <h2 className="text-3xl font-serif font-bold text-gray-900 mb-8 text-center">My Approach</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl text-white">📋</span>
                  </div>
                  <h3 className="text-lg font-serif font-semibold text-gray-900 mb-3">Deep-dive Reporting</h3>
                  <p className="text-gray-700">
                    Thorough investigation balanced with empathy, aiming to illuminate untold stories
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl text-white">❤️</span>
                  </div>
                  <h3 className="text-lg font-serif font-semibold text-gray-900 mb-3">Empathetic Storytelling</h3>
                  <p className="text-gray-700">
                    Giving voice to marginalized communities and fostering understanding through narrative
                  </p>
                </div>
              </div>
            </div>

            {/* Mission Statement */}
            <div className="text-center mb-12">
              <blockquote className="border-l-4 border-primary-500 pl-6 italic text-xl text-gray-700 my-8 text-left max-w-3xl mx-auto font-serif">
                "To bring attention to marginalized voices and spark change through story-driven journalism."
              </blockquote>
            </div>

            {/* Accomplishments */}
            <div className="mb-16">
              <h2 className="text-3xl font-serif font-bold text-gray-900 mb-8 text-center">Recognition</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white rounded-lg p-6 shadow-sm">
                  <h3 className="text-xl font-serif font-semibold text-gray-900 mb-4">Published Work</h3>
                  <p className="text-gray-700 mb-4">
                    Published across major digital platforms, contributing thought-provoking features to cultural and current-affairs publications.
                  </p>
                </div>
                <div className="bg-white rounded-lg p-6 shadow-sm">
                  <h3 className="text-xl font-serif font-semibold text-gray-900 mb-4">Recognition</h3>
                  <p className="text-gray-700 mb-4">
                    Known for sharp insight and narrative depth in investigative journalism, with a focus on underserved communities.
                  </p>
                </div>
              </div>
            </div>

            {/* Connect Section */}
            <div className="text-center mb-12">
              <h2 className="text-3xl font-serif font-bold text-gray-900 mb-6">Let's Connect</h2>
              <p className="text-lg text-gray-700 mb-8 max-w-2xl mx-auto">
                Interested in collaborating on investigative projects, sharing story ideas, or discussing the intersection of journalism and social justice? I'd love to hear from you.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/posts"
                  className="inline-flex items-center px-8 py-4 bg-primary-600 text-white font-semibold rounded-md hover:bg-primary-700 transition-colors duration-200 shadow-md"
                >
                  Read My Stories
                </Link>
                <a
                  href="https://medium.com/@tarunibanerjee044"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-8 py-4 border-2 border-primary-600 text-primary-600 font-semibold rounded-md hover:bg-primary-600 hover:text-white transition-colors duration-200"
                >
                  Medium Profile
                </a>
              </div>
            </div>

            {/* Contact Information */}
            <div className="border-t border-warm-300 pt-12">
              <h2 className="text-3xl font-serif font-bold text-gray-900 mb-8 text-center">Contact</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white rounded-lg p-6 shadow-sm text-center">
                  <h3 className="text-lg font-serif font-semibold text-gray-900 mb-3">Professional Inquiries</h3>
                  <p className="text-gray-700 mb-2">
                    <a href="mailto:taruni.banerjee.journalist@gmail.com" className="text-primary-600 hover:text-primary-700 transition-colors">
                      taruni.banerjee.journalist@gmail.com
                    </a>
                  </p>
                  <p className="text-sm text-gray-500">
                    Story tips, collaboration opportunities, media inquiries
                  </p>
                </div>
                <div className="bg-white rounded-lg p-6 shadow-sm text-center">
                  <h3 className="text-lg font-serif font-semibold text-gray-900 mb-3">Follow My Work</h3>
                  <div className="space-y-2">
                    <p>
                      <a 
                        href="https://medium.com/@tarunibanerjee044" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary-600 hover:text-primary-700 transition-colors"
                      >
                        Medium
                      </a>
                    </p>
                    <p>
                      <a 
                        href="https://instagram.com/tarunibanerjee" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary-600 hover:text-primary-700 transition-colors"
                      >
                        Instagram
                      </a>
                    </p>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    Visual storytelling and project previews
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About; 