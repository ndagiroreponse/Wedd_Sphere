import Image from "next/image";
import Link from "next/link";

const Footer = () => {
  const socials = [
    {
      id: "0",
      title: "Discord",
      iconUrl: "/socials/discord.svg",
      url: "#",
    },
    {
      id: "1",
      title: "Twitter",
      iconUrl: "/socials/twitter.svg",
      url: "#",
    },
    {
      id: "2",
      title: "Instagram",
      iconUrl: "/socials/instagram.svg",
      url: "https://www.instagram.com/ubukwe_hub?igsh=MTFjdDNpaWU5NmMwcw==",
    },
    {
      id: "3",
      title: "Telegram",
      iconUrl: "/socials/telegram.svg",
      url: "#",
    },
    {
      id: "4",
      title: "Facebook",
      iconUrl: "/socials/facebook.svg",
      url: "#",
    },
  ];
  return (
    <footer className="bg-gray-900 text-white py-16 px-2 md:px-5">
      <div className="container mx-auto grid grid-cols-4 gap-8">
        <div>
          <h3 className="text-xl font-bold mb-4">
            <Link href="/" className="flex">
              <Image
                src="/images/logo.png"
                alt="Logo"
                width={45}
                height={45}
                className="rounded-full"
              />
              <p className="grid text-sm ml-2">
                <span className="block">Ubukwe </span>
                <span className="block">Hub</span>
              </p>
            </Link>
          </h3>
          <p className="text-gray-400">
            Your one-stop platform for wedding planning
          </p>
        </div>
        <div>
          <h4 className="font-semibold mb-4">Quick Links</h4>
          <ul className="space-y-2">
            <li>
              <a href="#" className="text-gray-400 hover:text-white">
                Vendors
              </a>
            </li>
            <li>
              <a href="/inspiration" className="text-gray-400 hover:text-white">
                Inspiration
              </a>
            </li>
            <li>
              <a
                href="/planning-tools"
                className="text-gray-400 hover:text-white"
              >
                Planning Tools
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-4">Support</h4>
          <ul className="space-y-2">
            <li>
              <a href="#" className="text-gray-400 hover:text-white">
                Help Center
              </a>
            </li>
            <li>
              <a href="#" className="text-gray-400 hover:text-white">
                Contact Us
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-4">Follow Us</h4>
          <div className="flex space-x-4">
            {/* Social Media Icons */}
            {socials.map((social) => (
              <a
                key={social.id}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Image
                  src={social.iconUrl}
                  width={16}
                  height={16}
                  alt={social.title}
                />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
